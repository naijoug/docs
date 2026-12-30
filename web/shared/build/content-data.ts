import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileToLogicalPath, formatRendererUrl, type RendererInfo } from "../site-meta";
import { paths as lessonPaths } from "../components/lessons";
import type { Knowledge } from "../components/learning";
import type { HealthData, PracticeQuestion, ReadingEntry } from "../components/runtime";
import { parseSimpleFrontmatter } from "./navigation";

const LEGACY_METHODS: Record<string, number[]> = {
  哈希: [1, 41, 169, 229, 242, 442, 448, 645],
  链表: [2, 19, 21, 23, 25, 82, 83, 86, 141, 142, 143, 147, 160, 203, 206, 237, 328, 382, 876],
  滑动窗口: [3, 76, 239, 438, 567],
  双指针: [11, 15, 16, 18, 26, 27, 42, 75, 80, 88, 125, 167, 202, 283, 287, 344, 345, 541, 557, 633, 680, 1616],
  字符串: [8, 43, 214, 415],
  栈: [20, 32, 225, 232],
  二分: [34, 35, 162, 278, 367, 704, 793, 1201],
  回溯: [39, 40, 46, 47, 51, 52, 77, 78, 90, 216, 698],
  动态规划: [5, 53, 70, 72, 121, 123, 188, 264, 279, 300, 309, 313, 322, 486, 509, 714, 877, 1137],
  贪心: [122],
  树: [94, 98, 100, 101, 102, 103, 104, 105, 106, 107, 111, 144, 145, 226, 235, 236, 314, 429, 543, 572, 589, 590, 637, 889, 987],
  位运算: [136, 191, 231, 260, 268, 342, 672, 810, 927],
  数学: [7, 50, 172, 204, 263, 292, 319, 326, 372],
  设计: [146, 384, 398],
  排序: [215, 912, 969],
  图: [752],
  分治: [241],
  数组: [54, 915, 2016],
};

const LEGACY_MAP = new Map(
  Object.entries(LEGACY_METHODS).flatMap(([tag, ids]) => ids.map((id) => [String(id), tag] as const)),
);

const LEVELS: Record<string, string> = { "🟢": "简单", "🟠": "中等", "🔴": "困难" };

export interface MarkdownFileEntry {
  relPath: string; // POSIX relative to documents/
  fullPath: string;
  logicalPath: string;
  title: string;
  content: string;
  isArticle: boolean;
}

export function isPublishedArticle(relPath: string): boolean {
  return (
    !!relPath &&
    relPath.includes("/") &&
    !relPath.endsWith("README.md") &&
    !relPath.split("/").some((s) => s.startsWith(".") || s === "template")
  );
}

export function collectMarkdownFiles(docsDir: string): MarkdownFileEntry[] {
  const out: MarkdownFileEntry[] = [];
  function walk(dir: string) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith(".")) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.isFile() && entry.name.endsWith(".md")) {
        const rel = path.relative(docsDir, full).replace(/\\/g, "/");
        const fm = parseSimpleFrontmatter(full);
        const content = fs.readFileSync(full, "utf-8");
        const title = fm.title || path.basename(rel, ".md");
        out.push({
          relPath: rel,
          fullPath: full,
          logicalPath: fileToLogicalPath(rel),
          title,
          content,
          isArticle: isPublishedArticle(rel),
        });
      }
    }
  }
  walk(docsDir);
  out.sort((a, b) => a.relPath.localeCompare(b.relPath, "en"));
  return out;
}

export function buildPracticeData(
  files: MarkdownFileEntry[],
  renderer: Pick<RendererInfo, "base" | "urlStyle">,
  slugifyQuestionHeading: (rawHeading: string) => string,
): PracticeQuestion[] {
  const questions: Omit<PracticeQuestion, "batch">[] = [];
  for (const file of files) {
    if (!/^leetcode\/problems\/(?:0x\d+|LCR)\.md$/.test(file.relPath)) continue;
    const lcr = file.relPath.endsWith("/LCR.md");
    for (const part of file.content.split(/^## (?=\d)/m).slice(1)) {
      const match = part.match(
        /^(\d+)([^\n]*)\n[\s\S]*?^- \[([🟢🟠🔴]) (\d+) - (.+?)\]\((https:\/\/leetcode\.(?:cn|com)\/problems\/[^)]+)\)/mu,
      );
      if (!match) {
        throw new Error(`Check question caption in ${file.relPath}: ${part.slice(0, 24)}`);
      }
      const [, raw, status, level, num, title, original] = match;
      const id = lcr ? "LCR " + num : num;
      const tag = part.match(/::: details[^\n]*\s+\*\*([^*\n]+)\*\*　/);
      const method = lcr
        ? ({ "126": "动态规划", "136": "链表", "147": "栈" } as Record<string, string>)[num]
        : LEGACY_MAP.get(num) ?? tag?.[1];
      const headingRaw = `${raw}${status}`.trim();
      const anchor = slugifyQuestionHeading(headingRaw);
      const pageUrl = formatRendererUrl(file.logicalPath, renderer);
      questions.push({
        id,
        title,
        original,
        method: method || "其他",
        level: LEVELS[level] || "中等",
        url: `${pageUrl}#${anchor}`,
      });
    }
  }
  questions.sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }));
  if (!questions.length || new Set(questions.map((q) => q.id)).size !== questions.length) {
    throw new Error("Missing or duplicate training questions");
  }
  const batches = [
    { tags: ["数组", "字符串", "哈希", "双指针", "滑动窗口", "矩阵"], limit: 30 },
    { tags: ["链表", "树", "栈", "单调栈"], limit: 30 },
    { tags: ["图", "并查集"], limit: 25 },
    { tags: ["动态规划", "背包", "贪心", "回溯"], limit: 30 },
  ];
  return questions.map((q) => {
    const i = batches.findIndex((b) => b.limit > 0 && b.tags.includes(q.method));
    if (i !== -1) batches[i].limit--;
    return { ...q, batch: i === -1 ? 5 : i + 1 };
  });
}

export function buildReadingIndex(files: MarkdownFileEntry[]): ReadingEntry[] {
  const byRel = new Map(files.map((f) => [f.relPath, f]));
  const articles = files.filter((f) => f.isArticle);
  const known = new Set(articles.map((a) => a.logicalPath));
  for (const item of lessonPaths.flatMap((track) => track.items)) {
    if (!known.has(item.path)) {
      throw new Error("Broken lesson path " + item.path);
    }
  }
  return articles
    .map((f) => {
      const related = new Set<string>();
      for (const link of f.content.matchAll(/\]\(([^)#\s]+\.md)(?:#[^)]*)?\)/g)) {
        const target = byRel.get(path.posix.join(path.posix.dirname(f.relPath), link[1]));
        if (target && target.logicalPath !== f.logicalPath && known.has(target.logicalPath)) {
          related.add(target.logicalPath);
        }
      }
      return { path: f.logicalPath, title: f.title, related: [...related].slice(0, 3) };
    })
    .sort((a, b) => a.path.localeCompare(b.path, "en"));
}

export function buildHealthReport(files: MarkdownFileEntry[], repoRoot: string): HealthData {
  const byRel = new Map(files.map((f) => [f.relPath, f]));
  const articles = files.filter((f) => f.isArticle);
  const inventory = JSON.parse(
    execFileSync("python3", ["-B", path.resolve(repoRoot, "scripts/check-content-health.py"), "--json"], {
      cwd: repoRoot,
      encoding: "utf-8",
    }),
  ) as { path: string; line: number; scope: string; rule: string }[];

  const issues = inventory.map((row) => {
    const entry = byRel.get(row.path);
    return { ...row, url: entry?.logicalPath, title: entry?.title || row.path };
  });
  return { issues, articles: articles.length, pages: files.length };
}

function plainText(html: string): string {
  return html
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractPassagesFromHtml(renderedHtml: string): Knowledge["passages"] {
  const body = renderedHtml.replace(/<(pre|script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "");
  const rows: Knowledge["passages"] = [];
  let anchor = "",
    heading = "";
  for (const m of body.matchAll(/<(h[2-4]|p|li)\b([^>]*)>([\s\S]*?)<\/\1>/g)) {
    const text = plainText(m[3]);
    if (m[1].startsWith("h")) {
      heading = text.replace(/^#\s*/, "");
      anchor = m[2].match(/\bid="([^"]+)"/)?.[1] || "";
    } else if (text.length >= 22 && !/^https?:|^\/\/ #|^@tab |^本页用于/.test(text)) {
      rows.push({ heading, anchor, text: text.length > 550 ? text.slice(0, 550) + "…" : text });
    }
  }
  return rows;
}

function stripInlineMarkdown(line: string): string {
  return line
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/==([^=]+)==/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function buildKnowledgeFromMarkdown(
  files: MarkdownFileEntry[],
  slugifyHeading: (heading: string) => string,
): Knowledge[] {
  const knowledge: Knowledge[] = [];
  for (const file of files) {
    if (!file.isArticle) continue;
    if (file.logicalPath.startsWith("/awesome/") || file.logicalPath.startsWith("/digest/")) continue;

    const body = file.content.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");
    const lines = body.split(/\r?\n/);
    const passages: Knowledge["passages"] = [];
    const seenAnchors = new Map<string, number>();
    let heading = "";
    let anchor = "";
    let inFence = false;
    let paragraph: string[] = [];

    const flushParagraph = () => {
      if (!paragraph.length) return;
      const text = stripInlineMarkdown(paragraph.join(" "));
      paragraph = [];
      if (text.length >= 22 && !/^https?:|^\/\/ #|^@tab |^本页用于/.test(text)) {
        passages.push({ heading, anchor, text: text.length > 550 ? text.slice(0, 550) + "…" : text });
      }
    };

    for (const rawLine of lines) {
      if (/^[ \t]*(`{3,}|~{3,})/.test(rawLine)) {
        flushParagraph();
        inFence = !inFence;
        continue;
      }
      if (inFence) continue;
      if (/^[ \t]*<!--/.test(rawLine) || /^[ \t]*:{3,}/.test(rawLine) || /^[ \t]*@tab\b/.test(rawLine)) {
        flushParagraph();
        continue;
      }
      const hMatch = rawLine.match(/^(#{2,4})\s+(.+?)\s*#*\s*$/);
      if (hMatch) {
        flushParagraph();
        heading = stripInlineMarkdown(hMatch[2]);
        const baseSlug = slugifyHeading(heading);
        const count = seenAnchors.get(baseSlug) || 0;
        seenAnchors.set(baseSlug, count + 1);
        anchor = count === 0 ? baseSlug : `${baseSlug}-${count}`;
        continue;
      }
      if (!rawLine.trim() || /^[ \t]*\|/.test(rawLine) || /^[ \t]*---+[ \t]*$/.test(rawLine)) {
        flushParagraph();
        continue;
      }
      const listMatch = rawLine.match(/^[ \t]*(?:[-*+]|\d+\.)\s+(.+)$/);
      if (listMatch) {
        flushParagraph();
        const text = stripInlineMarkdown(listMatch[1]);
        if (text.length >= 22 && !/^https?:|^\/\/ #|^@tab |^本页用于/.test(text)) {
          passages.push({ heading, anchor, text: text.length > 550 ? text.slice(0, 550) + "…" : text });
        }
        continue;
      }
      const quoteLine = rawLine.replace(/^[ \t]*>\s?/, "");
      paragraph.push(quoteLine);
    }
    flushParagraph();

    if (passages.length) {
      knowledge.push({ path: file.logicalPath, title: file.title, passages });
    }
  }
  return knowledge;
}
