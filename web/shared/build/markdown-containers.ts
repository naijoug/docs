/**
 * Stack-aware preprocessor that converts VuePress Theme Hope `::: code-tabs`
 * blocks (`@tab <label>` + fenced code block) into VitePress native
 * `::: code-group` blocks (` ```lang [label] `).
 */
export function convertCodeTabsToCodeGroup(markdown: string): string {
  const lines = markdown.split(/\r?\n/);
  const out: string[] = [];
  const containerStack: ("code-tabs" | "other")[] = [];
  let activeFence: { char: string; len: number } | null = null;
  let pendingTab: string | null = null;

  for (const line of lines) {
    const inCodeTabs = containerStack[containerStack.length - 1] === "code-tabs";
    const fenceMatch = line.match(/^([ \t]*)(`{3,}|~{3,})(.*)$/);

    if (fenceMatch) {
      const [, indent, marker, rest] = fenceMatch;
      if (!activeFence) {
        activeFence = { char: marker[0], len: marker.length };
        if (inCodeTabs && pendingTab) {
          const trimmedRest = rest.trim();
          const hasTitle = /\[[^\]]+\]/.test(trimmedRest);
          if (hasTitle) {
            out.push(line);
          } else {
            const lang = trimmedRest || "text";
            out.push(`${indent}${marker}${lang} [${pendingTab}]`);
          }
          pendingTab = null;
          continue;
        }
      } else if (
        marker[0] === activeFence.char &&
        marker.length >= activeFence.len &&
        rest.trim() === ""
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

    // Container open / close outside fenced code blocks
    const closeMatch = line.match(/^([ \t]*):{3,}[ \t]*$/);
    if (closeMatch && containerStack.length > 0) {
      const popped = containerStack.pop();
      if (popped === "code-tabs") {
        pendingTab = null;
      }
      out.push(line);
      continue;
    }

    const openMatch = line.match(/^([ \t]*)(:{3,})[ \t]*(\S.*)$/);
    if (openMatch) {
      const [, indent, colons, info] = openMatch;
      if (/^code-tabs\b/.test(info)) {
        containerStack.push("code-tabs");
        pendingTab = null;
        out.push(`${indent}${colons} code-group`);
        continue;
      }
      containerStack.push("other");
      out.push(line);
      continue;
    }

    if (inCodeTabs) {
      const tabMatch = line.match(/^[ \t]*@tab(?::active)?\s+(.+?)\s*$/);
      if (tabMatch) {
        pendingTab = tabMatch[1].trim();
        continue;
      }
    }

    out.push(line);
  }

  return out.join("\n");
}

/**
 * Shared Chinese + English word tokenizer using Intl.Segmenter for MiniSearch.
 * Used identically on both Node (index build) and browser (query parsing).
 */
let cachedSegmenter: Intl.Segmenter | null | undefined;

export function zhTokenize(text: string): string[] {
  if (cachedSegmenter === undefined) {
    cachedSegmenter =
      typeof Intl !== "undefined" && typeof Intl.Segmenter === "function"
        ? new Intl.Segmenter("zh-CN", { granularity: "word" })
        : null;
  }
  if (!cachedSegmenter) {
    return text.toLowerCase().split(/[\s\p{P}]+/u).filter(Boolean);
  }
  const tokens: string[] = [];
  for (const seg of cachedSegmenter.segment(text)) {
    if (seg.isWordLike) {
      const word = seg.segment.trim().toLowerCase();
      if (word) tokens.push(word);
    }
  }
  return tokens;
}
