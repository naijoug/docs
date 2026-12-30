import fs from "node:fs";
import path from "node:path";
import { resolveMarkdownIncludes } from "../../../shared/build/include-resolver";
import { fileToLogicalPath, formatRendererUrl, getRenderer } from "../../../shared/site-meta";

const ASTRO_RENDERER = getRenderer("astro");
const WHITELISTED_ISLANDS = new Set([
  "LearningCenter",
  "PracticeDeck",
  "AlgorithmLab",
  "BinarySearchDemo",
]);

function escapeHtmlAttr(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function escapeHtmlText(str: string): string {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/**
 * Replace inline ==mark==, ~sub~, ^sup^ outside inline code backticks.
 */
function transformInlineExtensions(line: string): string {
  // Split by inline code spans so we never touch code inside backticks
  const parts = line.split(/(`+[^`]*?`+)/g);
  return parts
    .map((part, idx) => {
      if (idx % 2 === 1) return part;
      return part
        .replace(/==([^=\n]+?)==/g, "<mark>$1</mark>")
        .replace(/(?<!\^)\^([^^\s]+?)\^(?!\^)/g, "<sup>$1</sup>")
        .replace(/(?<!~)~([^~\s]+?)~(?!~)/g, "<sub>$1</sub>");
    })
    .join("");
}

/**
 * Rewrite relative Markdown links and topic images to canonical Astro URLs.
 */
function rewriteLinksAndImages(
  line: string,
  currentFile: string,
  docsDir: string,
): string {
  const dir = path.dirname(currentFile);
  // Split by inline code spans so links inside `code` are untouched
  const parts = line.split(/(`+[^`]*?`+)/g);
  return parts
    .map((part, idx) => {
      if (idx % 2 === 1) return part;
      return part.replace(
        /(!?\[[^\]]*\]\()([^)\s]+?)([ \t]+"[^"]*")?(\))/g,
        (full, prefix: string, rawTarget: string, title = "", close: string) => {
          const isImage = prefix.startsWith("!");
          if (
            /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(rawTarget) ||
            rawTarget.startsWith("#") ||
            rawTarget.startsWith("//")
          ) {
            return full;
          }

          // Site-root asset URLs like /logo.svg or /assets/...
          if (rawTarget.startsWith("/")) {
            if (rawTarget.startsWith("/docs/")) return full;
            return `${prefix}${ASTRO_RENDERER.base}${rawTarget.slice(1)}${title}${close}`;
          }

          const m = rawTarget.match(/^([^?#]*)(\?[^#]*)?(#.*)?$/);
          const linkPath = m?.[1] || "";
          const query = m?.[2] || "";
          const hash = m?.[3] || "";

          if (isImage) {
            const absImg = path.resolve(dir, linkPath);
            if (fs.existsSync(absImg) && absImg.startsWith(docsDir + path.sep)) {
              const relFromDocs = path.relative(docsDir, absImg).replace(/\\/g, "/");
              return `${prefix}${ASTRO_RENDERER.base}_media/${encodeURI(relFromDocs)}${query}${hash}${title}${close}`;
            }
            return full;
          }

          // Internal relative Markdown / directory links
          let resolvedAbs: string | null = null;
          if (!linkPath) {
            return full;
          } else if (linkPath.endsWith("/")) {
            const candidate = path.resolve(dir, linkPath, "README.md");
            if (fs.existsSync(candidate)) resolvedAbs = candidate;
          } else if (linkPath.endsWith(".md")) {
            const candidate = path.resolve(dir, linkPath);
            if (fs.existsSync(candidate)) resolvedAbs = candidate;
          } else if (linkPath.endsWith(".html")) {
            const mdCandidate = path.resolve(dir, linkPath.slice(0, -5) + ".md");
            const htmlMdCandidate = path.resolve(dir, linkPath + ".md");
            if (fs.existsSync(mdCandidate)) resolvedAbs = mdCandidate;
            else if (fs.existsSync(htmlMdCandidate)) resolvedAbs = htmlMdCandidate;
          } else {
            const mdCandidate = path.resolve(dir, linkPath + ".md");
            const dirCandidate = path.resolve(dir, linkPath, "README.md");
            if (fs.existsSync(mdCandidate)) resolvedAbs = mdCandidate;
            else if (fs.existsSync(dirCandidate)) resolvedAbs = dirCandidate;
          }

          if (resolvedAbs && resolvedAbs.startsWith(docsDir + path.sep)) {
            const relFromDocs = path.relative(docsDir, resolvedAbs).replace(/\\/g, "/");
            const logical = fileToLogicalPath(relFromDocs);
            const targetUrl = formatRendererUrl(logical + query + hash, ASTRO_RENDERER);
            return `${prefix}${targetUrl}${title}${close}`;
          }
          return full;
        },
      );
    })
    .join("");
}

type ContainerFrame =
  | { kind: "details" }
  | { kind: "aside" }
  | { kind: "code-tabs"; tabs: { label: string; lines: string[] }[]; preamble: string[] }
  | { kind: "unknown" };

function renderCodeTabsHtml(tabs: { label: string; lines: string[] }[], preamble: string[]): string {
  if (!tabs.length) {
    return preamble.join("\n");
  }
  const buttons = tabs
    .map(
      (t, i) =>
        `<button type="button" role="tab" class="hope-tab-btn" aria-selected="${i === 0 ? "true" : "false"}" data-tab-index="${i}">${escapeHtmlText(t.label)}</button>`,
    )
    .join("");
  const panels = tabs
    .map(
      (t, i) =>
        `<div class="hope-tab-panel" role="tabpanel" data-tab-panel="${i}"${i === 0 ? "" : " hidden"}>\n\n${t.lines.join("\n")}\n\n</div>`,
    )
    .join("\n");
  const head = preamble.length ? preamble.join("\n") + "\n\n" : "";
  return `${head}<div class="hope-code-tabs" data-hope-tabs>\n<div class="hope-tab-list" role="tablist">${buttons}</div>\n${panels}\n</div>`;
}

/**
 * Convert VuePress Theme Hope containers (`::: details`, `::: code-tabs`,
 * `::: tip/warning/note/danger/caution`), whitelisted Vue island tags, inline
 * extensions, and relative links/media into standard Markdown + HTML for Astro.
 */
export function preprocessMarkdownForAstro(
  rawBody: string,
  options: { docsDir: string; currentFile: string },
): string {
  // 1. Expand `<!-- @include: ... -->` first so included fragments get full processing.
  const expanded = resolveMarkdownIncludes(rawBody, options);
  const lines = expanded.split(/\r?\n/);

  const rootOut: string[] = [];
  const stack: ContainerFrame[] = [];
  let activeFence: { char: string; len: number } | null = null;

  const pushLine = (line: string) => {
    const top = stack[stack.length - 1];
    if (top && top.kind === "code-tabs") {
      if (top.tabs.length > 0) {
        top.tabs[top.tabs.length - 1].lines.push(line);
      } else {
        top.preamble.push(line);
      }
    } else {
      rootOut.push(line);
    }
  };

  for (const rawLine of lines) {
    // Track fenced code blocks verbatim
    const fenceMatch = rawLine.match(/^[ \t]*(`{3,}|~{3,})(.*)$/);
    if (fenceMatch) {
      const [, marker, rest] = fenceMatch;
      if (!activeFence) {
        activeFence = { char: marker[0], len: marker.length };
      } else if (
        marker[0] === activeFence.char &&
        marker.length >= activeFence.len &&
        rest.trim() === ""
      ) {
        activeFence = null;
      }
      pushLine(rawLine);
      continue;
    }

    if (activeFence) {
      pushLine(rawLine);
      continue;
    }

    // Strip VuePress `// #region` / `// #endregion` marker lines cleanly on rendered problem pages?
    // Keep them out of rendered text if standalone, or leave them — stripping keeps pages cleaner!
    if (/^\s*\/\/\s*#(?:end)?region\b/.test(rawLine)) {
      continue;
    }

    // Container close `:::`
    if (/^[ \t]*:{3,}[ \t]*$/.test(rawLine) && stack.length > 0) {
      const frame = stack.pop()!;
      if (frame.kind === "details") {
        pushLine("\n</details>\n");
      } else if (frame.kind === "aside") {
        pushLine("\n</div></aside>\n");
      } else if (frame.kind === "code-tabs") {
        pushLine("\n" + renderCodeTabsHtml(frame.tabs, frame.preamble) + "\n");
      }
      continue;
    }

    // Container open `::: <type> [title]`
    const openMatch = rawLine.match(/^[ \t]*:{3,}[ \t]*([a-zA-Z0-9_-]+)(?:[ \t]+(.*))?$/);
    if (openMatch) {
      const type = openMatch[1].toLowerCase();
      const title = (openMatch[2] || "").trim();
      if (type === "details") {
        pushLine(`\n<details class="hope-details"><summary>${escapeHtmlText(title || "详情")}</summary>\n`);
        stack.push({ kind: "details" });
        continue;
      }
      if (type === "code-tabs") {
        stack.push({ kind: "code-tabs", tabs: [], preamble: [] });
        continue;
      }
      if (["tip", "note", "info", "warning", "caution", "danger", "important"].includes(type)) {
        const variant =
          type === "info" || type === "important"
            ? "note"
            : type === "warning"
              ? "caution"
              : type;
        const defaultTitles: Record<string, string> = {
          tip: "提示",
          note: "说明",
          caution: "注意",
          danger: "警告",
        };
        const label = title || defaultTitles[variant] || "提示";
        pushLine(
          `\n<aside class="starlight-aside starlight-aside--${variant}"><p class="starlight-aside__title">${escapeHtmlText(label)}</p><div class="starlight-aside__content">\n`,
        );
        stack.push({ kind: "aside" });
        continue;
      }
      stack.push({ kind: "unknown" });
      continue;
    }

    // `@tab` inside `::: code-tabs`
    const top = stack[stack.length - 1];
    if (top && top.kind === "code-tabs") {
      const tabMatch = rawLine.match(/^[ \t]*@tab(?::active)?\s+(.+?)\s*$/);
      if (tabMatch) {
        top.tabs.push({ label: tabMatch[1].trim(), lines: [] });
        continue;
      }
    }

    // Whitelisted Vue Island component tag `<LearningCenter />`, etc.
    const islandMatch = rawLine.match(/^[ \t]*<([A-Z][A-Za-z0-9]+)\s*\/>[ \t]*$/);
    if (islandMatch && WHITELISTED_ISLANDS.has(islandMatch[1])) {
      pushLine(`\n<div data-vue-island="${escapeHtmlAttr(islandMatch[1])}"></div>\n`);
      continue;
    }

    // Inline extensions + relative link/image rewriting
    let transformed = rewriteLinksAndImages(rawLine, options.currentFile, options.docsDir);
    transformed = transformInlineExtensions(transformed);
    pushLine(transformed);
  }

  // Close any unclosed containers defensively
  while (stack.length > 0) {
    const frame = stack.pop()!;
    if (frame.kind === "details") rootOut.push("\n</details>\n");
    else if (frame.kind === "aside") rootOut.push("\n</div></aside>\n");
    else if (frame.kind === "code-tabs") rootOut.push("\n" + renderCodeTabsHtml(frame.tabs, frame.preamble) + "\n");
  }

  return rootOut.join("\n");
}
