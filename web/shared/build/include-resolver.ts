import fs from "node:fs";
import path from "node:path";

export interface IncludeOptions {
  docsDir: string;
  currentFile: string;
}

const REGION_START_RE = /^\s*\/\/\s*#region\s+(.+?)\s*$/;
const REGION_END_RE = /^\s*\/\/\s*#endregion(?:\s+(.+?))?\s*$/;
const INCLUDE_LINE_RE = /^[ \t]*<!--\s*@include:\s*([^\s>]+?)\s*-->[ \t]*$/;

function stripFrontmatter(text: string): string {
  return text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");
}

function extractRegion(content: string, regionName: string): string | null {
  const lines = content.split(/\r?\n/);
  let inRegion = false;
  const collected: string[] = [];
  for (const line of lines) {
    if (!inRegion) {
      const m = line.match(REGION_START_RE);
      if (m && m[1].trim() === regionName) {
        inRegion = true;
      }
    } else {
      const end = line.match(REGION_END_RE);
      if (end && (!end[1] || end[1].trim() === regionName)) {
        return collected.join("\n");
      }
      collected.push(line);
    }
  }
  return null;
}

function extractLineRange(content: string, rangeSpec: string): string {
  const lines = content.split(/\r?\n/);
  const match = rangeSpec.match(/^(\d*)-(\d*)$/);
  if (!match) return content;
  const start = match[1] ? Math.max(1, Number(match[1])) : 1;
  const end = match[2] ? Math.min(lines.length, Number(match[2])) : lines.length;
  return lines.slice(start - 1, end).join("\n");
}

function resolveTargetPath(rawTarget: string, currentFile: string, docsDir: string): string {
  let target = rawTarget;
  if (target.startsWith("@leetcode")) {
    target = path.resolve(docsDir, "leetcode" + target.slice("@leetcode".length));
  } else if (target.startsWith("@")) {
    target = path.resolve(docsDir, target.slice(1));
  } else {
    target = path.resolve(path.dirname(currentFile), target);
  }
  return target;
}

/**
 * Rewrite relative Markdown links/images inside an included fragment so they
 * remain valid when embedded into `hostFile`.
 */
function rewriteRelativePaths(markdown: string, sourceFile: string, hostFile: string): string {
  const sourceDir = path.dirname(sourceFile);
  const hostDir = path.dirname(hostFile);
  if (sourceDir === hostDir) return markdown;

  const lines = markdown.split(/\r?\n/);
  const out: string[] = [];
  let activeFence: { char: string; len: number } | null = null;

  for (const line of lines) {
    const fenceMatch = line.match(/^[ \t]*(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (!activeFence) {
        activeFence = { char: marker[0], len: marker.length };
      } else if (
        marker[0] === activeFence.char &&
        marker.length >= activeFence.len &&
        /^[ \t]*[`~]+[ \t]*$/.test(line)
      ) {
        activeFence = null;
      }
      out.push(line);
      continue;
    }
    if (activeFence) {
      out.push(line);
      continue;
    }
    out.push(
      line.replace(
        /(\]\()(?![a-zA-Z][a-zA-Z0-9+.-]*:|#|\/)([^)\s#?]+?)(\?[^)#]*)?(#[^)]*)?([ \t]+"[^"]*")?(\))/g,
        (full, open, rawPath: string, query = "", hash = "", title = "", close) => {
          const abs = path.resolve(sourceDir, rawPath);
          let rel = path.relative(hostDir, abs).replace(/\\/g, "/");
          if (!rel.startsWith(".") && !rel.startsWith("/")) rel = "./" + rel;
          return `${open}${rel}${query}${hash}${title}${close}`;
        },
      ),
    );
  }
  return out.join("\n");
}

/**
 * Expand standalone `<!-- @include: path[#region|{start-end}] -->` directives
 * outside fenced code blocks, rewriting relative paths inside included slices
 * relative to the host Markdown file.
 */
export function resolveMarkdownIncludes(
  markdown: string,
  options: IncludeOptions,
  visited: Set<string> = new Set(),
): string {
  const lines = markdown.split(/\r?\n/);
  const out: string[] = [];
  let activeFence: { char: string; len: number } | null = null;

  for (const line of lines) {
    const fenceMatch = line.match(/^[ \t]*(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (!activeFence) {
        activeFence = { char: marker[0], len: marker.length };
      } else if (
        marker[0] === activeFence.char &&
        marker.length >= activeFence.len &&
        /^[ \t]*[`~]+[ \t]*$/.test(line)
      ) {
        activeFence = null;
      }
      out.push(line);
      continue;
    }

    if (activeFence) {
      out.push(line);
      continue;
    }

    const incMatch = line.match(INCLUDE_LINE_RE);
    if (!incMatch) {
      out.push(line);
      continue;
    }

    const rawSpec = incMatch[1].trim();
    const specMatch = rawSpec.match(/^([^#{]+?)(?:\{([^}]+)\}|#(.+))?$/);
    if (!specMatch) {
      out.push(line);
      continue;
    }

    const [, filePart, lineRange, regionName] = specMatch;
    const targetFile = resolveTargetPath(filePart, options.currentFile, options.docsDir);
    const visitKey = `${targetFile}::${regionName || lineRange || ""}`;
    if (!fs.existsSync(targetFile) || visited.has(visitKey)) {
      out.push(line);
      continue;
    }

    let included = fs.readFileSync(targetFile, "utf-8");
    if (regionName) {
      const slice = extractRegion(included, regionName);
      if (slice === null) {
        throw new Error(
          `Missing #region ${regionName} in ${targetFile} (included from ${options.currentFile})`,
        );
      }
      included = slice;
    } else if (lineRange) {
      included = extractLineRange(included, lineRange);
    } else {
      included = stripFrontmatter(included);
    }

    const nextVisited = new Set(visited);
    nextVisited.add(visitKey);
    const nested = resolveMarkdownIncludes(
      included,
      { ...options, currentFile: targetFile },
      nextVisited,
    );
    out.push(rewriteRelativePaths(nested, targetFile, options.currentFile));
  }

  return out.join("\n");
}
