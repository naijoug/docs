/**
 * Bespoke geometric SVG icon library for naijoug/docs.
 * Replaces all VuePress Theme Hope automatic FontAwesome icons across
 * Astro, VitePress, and VuePress with one consistent 24x24 vector system.
 */
export interface CustomIconDef {
  paths: string;
}

const ICONS: Record<string, string> = {
  // Core brand & navigation
  codex:
    '<rect x="4" y="3.5" width="16" height="17" rx="3" fill="currentColor" fill-opacity=".1"/><path d="M4 6.5A3 3 0 0 1 7 3.5h12a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H7a3 3 0 0 1-3-3v-11Z"/><path d="M8.5 8.5h7M8.5 12h5.5M8.5 15.5h4"/>',
  compass:
    '<circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity=".08"/><circle cx="12" cy="12" r="8.5"/><path d="m15.6 8.4-2.1 5.1-5.1 2.1 2.1-5.1 5.1-2.1Z" fill="currentColor" fill-opacity=".22"/>',
  spark:
    '<path d="M12 3.2 14.3 9l5.7 2.3-5.7 2.3L12 19.3l-2.3-5.7L4 11.3 9.7 9 12 3.2Z" fill="currentColor" fill-opacity=".16"/><path d="M18.5 4v3M17 5.5h3"/>',
  terminal:
    '<rect x="3" y="4.5" width="18" height="15" rx="2.5" fill="currentColor" fill-opacity=".08"/><rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="m7.5 9.5 3 2.5-3 2.5M12.5 14.5h4"/>',
  algo:
    '<circle cx="12" cy="5.5" r="2.2" fill="currentColor" fill-opacity=".22"/><circle cx="6.5" cy="13.5" r="2.2" fill="currentColor" fill-opacity=".14"/><circle cx="17.5" cy="13.5" r="2.2" fill="currentColor" fill-opacity=".14"/><circle cx="12" cy="19" r="1.8" fill="currentColor" fill-opacity=".22"/><path d="M10.7 7.3 7.8 11.7M13.3 7.3l2.9 4.4M8 15.1l2.7 2.6M16 15.1l-2.7 2.6"/>',
  cpu:
    '<rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor" fill-opacity=".12"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3"/>',
  network:
    '<circle cx="12" cy="5.5" r="2.2" fill="currentColor" fill-opacity=".18"/><circle cx="5.5" cy="17.5" r="2.2" fill="currentColor" fill-opacity=".18"/><circle cx="18.5" cy="17.5" r="2.2" fill="currentColor" fill-opacity=".18"/><path d="M12 7.7v4.3m0 0-5 3.8m5-3.8 5 3.8"/>',
  briefcase:
    '<rect x="3.5" y="7.5" width="17" height="12" rx="2.5" fill="currentColor" fill-opacity=".1"/><path d="M8.5 7.5V5.8A1.8 1.8 0 0 1 10.3 4h3.4a1.8 1.8 0 0 1 1.8 1.8v1.7M3.5 12.5h17"/>',
  wrench:
    '<path d="M14.7 6.3a4.5 4.5 0 0 0-5.8 5.8l-4.6 4.6a1.7 1.7 0 0 0 2.4 2.4l4.6-4.6a4.5 4.5 0 0 0 5.8-5.8l-2.3 2.3-2.4-2.4 2.3-2.3Z" fill="currentColor" fill-opacity=".12"/>',
  lang:
    '<path d="m8.5 7.5-4.5 4.5 4.5 4.5M15.5 7.5l4.5 4.5-4.5 4.5M13.5 5.5l-3 13"/>',
  layers:
    '<path d="m12 4 8.5 4.5L12 13 3.5 8.5 12 4Z" fill="currentColor" fill-opacity=".16"/><path d="m3.5 12.5 8.5 4.5 8.5-4.5M3.5 16.5 12 21l8.5-4.5"/>',
  shield:
    '<path d="M12 3.5 19 6.5v5c0 4.4-3 7.7-7 9-4-1.3-7-4.6-7-9v-5l7-3Z" fill="currentColor" fill-opacity=".12"/><path d="m9.5 12 1.8 1.8 3.6-3.8"/>',
  mobile:
    '<rect x="6.5" y="3" width="11" height="18" rx="2.5" fill="currentColor" fill-opacity=".1"/><path d="M10.5 6h3M11.5 17.5h1"/>',
  globe:
    '<circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity=".08"/><ellipse cx="12" cy="12" rx="3.8" ry="8.5"/><path d="M4 9.5h16M4 14.5h16"/>',
  server:
    '<rect x="3.5" y="4.5" width="17" height="6" rx="1.8" fill="currentColor" fill-opacity=".12"/><rect x="3.5" y="13.5" width="17" height="6" rx="1.8" fill="currentColor" fill-opacity=".08"/><circle cx="7" cy="7.5" r=".9" fill="currentColor"/><circle cx="7" cy="16.5" r=".9" fill="currentColor"/><path d="M11 7.5h6M11 16.5h6"/>',
  database:
    '<ellipse cx="12" cy="6" rx="7.5" ry="2.8" fill="currentColor" fill-opacity=".18"/><path d="M4.5 6v12c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8V6"/><path d="M4.5 12c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8"/>',
  cluster:
    '<rect x="9" y="3.5" width="6" height="5" rx="1.2" fill="currentColor" fill-opacity=".18"/><rect x="3.5" y="15.5" width="6" height="5" rx="1.2" fill="currentColor" fill-opacity=".12"/><rect x="14.5" y="15.5" width="6" height="5" rx="1.2" fill="currentColor" fill-opacity=".12"/><path d="M12 8.5v3.5m0 0H6.5v3.5m5.5-3.5h5.5v3.5"/>',
  brain:
    '<circle cx="12" cy="12" r="2.2" fill="currentColor" fill-opacity=".28"/><circle cx="6.5" cy="7.5" r="1.7" fill="currentColor" fill-opacity=".16"/><circle cx="17.5" cy="7.5" r="1.7" fill="currentColor" fill-opacity=".16"/><circle cx="6.5" cy="16.5" r="1.7" fill="currentColor" fill-opacity=".16"/><circle cx="17.5" cy="16.5" r="1.7" fill="currentColor" fill-opacity=".16"/><path d="m7.9 8.7 2.5 2M16.1 8.7l-2.5 2M7.9 15.3l2.5-2M16.1 15.3l-2.5-2M6.5 9.2v5.6M17.5 9.2v5.6"/>',
  chain:
    '<rect x="4" y="4.5" width="6.5" height="6.5" rx="1.5" fill="currentColor" fill-opacity=".14"/><rect x="13.5" y="13" width="6.5" height="6.5" rx="1.5" fill="currentColor" fill-opacity=".14"/><path d="M10.5 7.8h3.2a2 2 0 0 1 2 2V13M13.5 16.2h-3.2a2 2 0 0 1-2-2V11"/>',
  radar:
    '<circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity=".07"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12l5.8-5.8"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/>',
  curated:
    '<path d="M5.5 4.5h13a1.5 1.5 0 0 1 1.5 1.5v14l-8-4-8 4V6a1.5 1.5 0 0 1 1.5-1.5Z" fill="currentColor" fill-opacity=".14"/>',
  digest:
    '<rect x="4" y="4" width="16" height="16" rx="2.5" fill="currentColor" fill-opacity=".1"/><path d="M8 8.5h8M8 12h8M8 15.5h5"/>',
  book:
    '<path d="M12 6.5C10.3 5 7.5 4.5 4.5 5v13c3-.5 5.8 0 7.5 1.5 1.7-1.5 4.5-2 7.5-1.5V5c-3-.5-5.8 0-7.5 1.5Z" fill="currentColor" fill-opacity=".1"/><path d="M12 6.5v13"/>',
  interview:
    '<path d="M4.5 6.5A2.5 2.5 0 0 1 7 4h10a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 17 16h-5.2L7.5 19.5V16H7a2.5 2.5 0 0 1-2.5-2.5v-7Z" fill="currentColor" fill-opacity=".1"/><path d="M9.7 9.2a2.3 2.3 0 1 1 3.3 2.1c-.6.3-1 .8-1 1.4m0 2.3h.01"/>',
  blog:
    '<path d="M5 19 19 5M11 5h8v8" /><rect x="4" y="8" width="12" height="12" rx="2.5" fill="currentColor" fill-opacity=".08"/>',
  note:
    '<path d="M6.5 4h7.8L18.5 8.2V19a1.5 1.5 0 0 1-1.5 1.5h-10.5A1.5 1.5 0 0 1 5 19V5.5A1.5 1.5 0 0 1 6.5 4Z" fill="currentColor" fill-opacity=".08"/><path d="M14 4v4.5h4.5M8.5 12h7M8.5 15.5h5"/>',
};

/**
 * Map legacy FontAwesome/Theme-Hope icon names (found in existing frontmatter
 * and VuePress sidebar configs) onto our bespoke custom icon keys.
 */
const ALIAS_MAP: Record<string, string> = {
  home: "codex",
  hashtag: "note",
  lightbulb: "spark",
  code: "lang",
  "laptop-code": "terminal",
  terminal: "terminal",
  blog: "blog",
  infinity: "algo",
  microchip: "cpu",
  sitemap: "network",
  "business-time": "briefcase",
  "screwdriver-wrench": "wrench",
  "mug-saucer": "layers",
  mobile: "mobile",
  globe: "globe",
  display: "globe",
  server: "server",
  database: "database",
  "box-open": "cluster",
  robot: "brain",
  "boxes-stacked": "chain",
  eye: "radar",
  gift: "curated",
  newspaper: "digest",
  "calendar-week": "digest",
  "calendar-days": "digest",
  book: "book",
  bucket: "curated",
  question: "interview",
};

export function resolveIconPaths(name?: string): string {
  if (!name) return ICONS.note;
  const clean = name.trim().replace(/^fa[srbl]?\s+/, "").replace(/^fa-/, "");
  const key = ICONS[clean] ? clean : ALIAS_MAP[clean] || "note";
  return ICONS[key];
}

export function renderCustomIconSvg(name?: string, size = 18, className = "nj-icon"): string {
  const paths = resolveIconPaths(name);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="${className}" aria-hidden="true">${paths}</svg>`;
}
