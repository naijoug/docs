/// <reference types="astro/client" />

declare module "virtual:docs-reading" {
  import type { ReadingEntry } from "../../shared/components/runtime";
  const data: ReadingEntry[];
  export default data;
}

declare module "virtual:docs-practice" {
  import type { PracticeQuestion } from "../../shared/components/runtime";
  const data: PracticeQuestion[];
  export default data;
}

declare module "virtual:docs-health" {
  import type { HealthData } from "../../shared/components/runtime";
  const data: HealthData;
  export default data;
}

declare module "virtual:docs-knowledge" {
  import type { Knowledge } from "../../shared/components/learning";
  const data: Knowledge[];
  export default data;
}
