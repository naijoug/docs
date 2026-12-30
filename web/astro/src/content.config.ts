import path from "node:path";
import { defineCollection } from "astro:content";
import { docsSchema } from "@astrojs/starlight/schema";
import { createDocsLoader } from "./loaders/docs-loader";

const docsDir = path.resolve(process.cwd(), "../../documents");

export const collections = {
  docs: defineCollection({
    loader: createDocsLoader(docsDir),
    schema: docsSchema(),
  }),
};
