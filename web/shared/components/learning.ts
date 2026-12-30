import { paths } from "./lessons";

export const lessons = paths.flatMap((route, track) =>
  route.items.map((item, step) => ({
    ...item,
    track,
    step,
    before: route.items[step - 1],
    after: route.items[step + 1],
  })),
);

export type Knowledge = {
  path: string;
  title: string;
  passages: { heading: string; anchor: string; text: string }[];
};
const compact = (s: string) => s.toLowerCase().replace(/[\s，。？！、,.?！]/g, "");
function terms(s: string) {
  const chunks = s.toLowerCase().match(/[a-z0-9_]+|[\u3400-\u9fff]+/g) || [];
  const tokens = new Set<string>();
  for (const w of chunks) {
    if (/^[a-z0-9_]/.test(w)) tokens.add(w);
    else for (let i = 1; i < w.length; i++) tokens.add(w.slice(i - 1, i + 1));
  }
  return [...tokens];
}
export function answer(index: Knowledge[], input: string) {
  const query = compact(
    input.replace(
      /为什么会|为什么|怎么做|怎么处理|怎么办|什么时候|如何|怎么|什么是|请问|怎样|是否|什么|为何|有哪些|可以|还能|吗/g,
      " ",
    ),
  );
  const keys = terms(query);
  if (!keys.length) return [];
  const ranked = [];
  for (const doc of index) {
    const title = compact(doc.title);
    let best;
    for (const p of doc.passages) {
      const text = compact(p.text),
        heading = compact(p.heading);
      const hits = keys.filter((k) => text.includes(k));
      const matches = keys.filter(
        (k) => title.includes(k) || heading.includes(k) || text.includes(k),
      );
      if (!hits.length || matches.length < Math.ceil(keys.length * 0.4)) continue;
      const score =
        hits.length * 3 +
        matches.length +
        keys.filter((k) => title.includes(k)).length * 3 +
        keys.filter((k) => heading.includes(k)).length * 2 +
        Number(text.includes(query)) * 7 +
        Number(title.includes(query)) * 4 +
        Number(heading.includes(query)) * 4 -
        Number(p.text.includes("？")) * 6 -
        Number(p.text.startsWith("自测")) * 3;
      if (!best || score > best.score) best = { score, title: doc.title, path: doc.path, ...p };
    }
    if (best) ranked.push(best);
  }
  return ranked.sort((a, b) => b.score - a.score).slice(0, 3);
}

export function windows(numbers: number[], k: number) {
  const queue: number[] = [],
    output: number[] = [];
  return numbers.map((x, i) => {
    const dropped: number[] = [];
    while (queue.length && queue[0] <= i - k) dropped.push(queue.shift()!);
    while (queue.length && numbers[queue[queue.length - 1]] <= x) dropped.push(queue.pop()!);
    queue.push(i);
    if (i >= k - 1) output.push(numbers[queue[0]]);
    return { i, queue: queue.slice(), dropped, output: output.slice() };
  });
}
