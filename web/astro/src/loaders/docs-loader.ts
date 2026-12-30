import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Loader } from "astro/loaders";
import { parseSimpleFrontmatter } from "../../../shared/build/navigation";
import { preprocessMarkdownForAstro } from "./preprocess";

export function relPathToStarlightId(relPath: string): string {
  const clean = relPath.replace(/\\/g, "/").replace(/^\/+/, "");
  if (clean === "README.md") return "index";
  if (clean.endsWith("/README.md")) return clean.slice(0, -"/README.md".length) + "/index";
  if (clean.endsWith(".html.md")) return clean.slice(0, -".html.md".length);
  return clean.replace(/\.md$/, "");
}

function splitFrontmatter(raw: string): { frontmatter: string; body: string } {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { frontmatter: "", body: raw };
  return { frontmatter: m[1], body: m[2] };
}

export function createDocsLoader(docsDir: string): Loader {
  return {
    name: "naijoug-docs-loader",
    async load(context) {
      const { store, parseData, config, generateDigest, logger } = context;
      const entryTypes = (context as any).entryTypes as Map<string, any> | undefined;
      const mdEntryType = entryTypes?.get(".md");
      const renderFn = mdEntryType?.getRenderFunction
        ? await mdEntryType.getRenderFunction(config)
        : null;

      const files: string[] = [];
      function walk(dir: string) {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          if (entry.name.startsWith(".")) continue;
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) {
            walk(full);
          } else if (entry.isFile() && entry.name.endsWith(".md")) {
            files.push(full);
          }
        }
      }
      walk(docsDir);
      files.sort();

      const seenIds = new Set<string>();
      for (const fullPath of files) {
        const relPath = path.relative(docsDir, fullPath).replace(/\\/g, "/");
        const id = relPathToStarlightId(relPath);
        seenIds.add(id);

        const raw = fs.readFileSync(fullPath, "utf-8");
        const fm = parseSimpleFrontmatter(fullPath);
        const { body } = splitFrontmatter(raw);
        const isHome = relPath === "README.md";
        const isLearn = relPath === "learn.md";

        const processedBody = isHome
          ? ""
          : preprocessMarkdownForAstro(body, { docsDir, currentFile: fullPath });

        const digest = generateDigest("v2\0" + relPath + "\0" + (fm.title || "") + "\0" + processedBody);
        const existing = store.get(id);
        if (existing && existing.digest === digest && existing.rendered) {
          continue;
        }

        const rawData: Record<string, unknown> = {
          title: fm.title || path.basename(relPath, ".md"),
          template: isHome || isLearn ? "splash" : "doc",
          editUrl: `https://github.com/naijoug/docs/edit/main/documents/${relPath}`,
        };
        if (isHome) {
          rawData.pagefind = false;
        }
        if (isLearn) {
          rawData.tableOfContents = false;
        }

        const data = await parseData({ id, data: rawData, filePath: fullPath });
        const rendered = renderFn
          ? await renderFn({ id, data, body: processedBody, filePath: fullPath, digest })
          : await context.renderMarkdown(processedBody);

        // Keep numeric LeetCode problem headings consistent with VuePress & VitePress (`_0001-✅`)
        if (rendered?.metadata?.headings && Array.isArray(rendered.metadata.headings)) {
          for (const h of rendered.metadata.headings) {
            if (h.depth === 2 && typeof h.text === "string") {
              const m = h.text.trim().match(/^(\d+)(.*)$/);
              if (m) {
                h.slug = "_" + m[1] + (m[2].includes("✅") ? "-✅" : "");
              }
            }
          }
        }

        const rootDir = fileURLToPath(config.root);
        const relToRoot = path.relative(rootDir, fullPath).replace(/\\/g, "/");
        store.set({
          id,
          data,
          body: processedBody,
          filePath: relToRoot,
          digest,
          rendered,
        });
      }

      for (const oldId of store.keys()) {
        if (!seenIds.has(oldId)) {
          store.delete(oldId);
        }
      }
      logger.info(`Loaded ${seenIds.size} Markdown documents from ${docsDir}`);
    },
  };
}
