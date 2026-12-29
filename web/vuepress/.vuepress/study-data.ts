import type { App } from "vuepress/core";

// Older entries predate the method labels in the problem bank.
const methods: Record<string, number[]> = {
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
const legacy = new Map(Object.entries(methods).flatMap(([tag, ids]) =>
  ids.map(id => [String(id), tag] as const)));
const levels = { "🟢": "简单", "🟠": "中等", "🔴": "困难" };

export async function preparePractice(app: App) {
  const questions = [];
  for (const page of app.pages) {
    if (!/^leetcode\/problems\/(?:0x\d+|LCR)\.md$/.test(page.filePathRelative ?? "")) continue;
    const lcr = page.filePathRelative?.endsWith("/LCR.md");
    for (const part of page.content.split(/^## (?=\d)/m).slice(1)) {
      const match = part.match(/^(\d+)([^\n]*)\n[\s\S]*?^- \[([🟢🟠🔴]) (\d+) - (.+?)\]\((https:\/\/leetcode\.(?:cn|com)\/problems\/[^)]+)\)/mu);
      if (!match) throw new Error(`Check question caption in ${page.path}: ${part.slice(0, 16)}`);
      const [, raw, status, level, num, title, original] = match;
      const id = lcr ? "LCR " + num : num;
      const tag = part.match(/::: details[^\n]*\s+\*\*([^*\n]+)\*\*　/);
      const method = lcr ? ({"126":"动态规划","136":"链表","147":"栈"} as Record<string,string>)[num]
        : legacy.get(num) ?? tag?.[1];
      questions.push({
        id, title, original, method: method || "其他", level: levels[level as keyof typeof levels],
        url: app.options.base + page.path.slice(1) + "#_" + raw + (status.includes("✅") ? "-✅" : ""),
      });
    }
  }
  questions.sort((a,b) => a.id.localeCompare(b.id, "en", {numeric:true}));
  if (!questions.length || new Set(questions.map(q=>q.id)).size !== questions.length)
    throw new Error("Missing or duplicate training questions");
  const batches = [
    { tags: ["数组","字符串","哈希","双指针","滑动窗口","矩阵"], limit: 30 },
    { tags: ["链表","树","栈","单调栈"], limit: 30 },
    { tags: ["图","并查集"], limit: 25 },
    { tags: ["动态规划","背包","贪心","回溯"], limit: 30 },
  ];
  const bank = questions.map(q => {
    const i = batches.findIndex(b => b.limit > 0 && b.tags.includes(q.method));
    if (i !== -1) batches[i].limit--;
    return { ...q, batch: i === -1 ? 5 : i + 1 };
  });
  await app.writeTemp("practice.json", JSON.stringify(bank));
}
