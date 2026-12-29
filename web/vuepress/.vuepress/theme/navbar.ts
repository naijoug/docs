import { navbar } from "vuepress-theme-hope";

export default navbar([
  { // 程序员必备技能
    text: "基础", link: "/programmer/", prefix: "/programmer/",
    children: [
      { text: "数据结构 + 算法", icon: "infinity", link: "core/" },
      { text: "网络知识", icon: "sitemap", link: "network/" },
      { text: "操作系统", icon: "microchip", link: "system/" },
      { text: "业务知识", icon: "business-time", link: "biz/" },
      { text: "实用工具", icon: "screwdriver-wrench", link: "tool/" },
    ]
  },
  { // 编程知识
    text: "编程", link: "/programming/", prefix: "/programming/",
    children: [
      { // 编程语言
        text: "编程语言", link: "lang/", prefix: "lang/",
        children: [
          "swift/",
          "java/",
          "dart/",
          "python/",
          "javascript/",
          "typescript/",
        ]
      },
      { // 概念知识
        text: "概念知识", link: "topic/", prefix: "topic/",
        children: [
          "paradigm",
          "code-style",
          "design-pattern",
          "cryptology",
        ]
      },
    ]
  },
  { // 前端知识
    text: "前端", link: "/frontend/", prefix: "/frontend/",
    children: [
      { // 客户端
        text: "客户端", link: "client/", prefix: "client/",
        children: [
          "ios/",
          "android/",
          "flutter/",
        ],
      },
      { // Web 端
        text: "Web 端", link: "web/", prefix: "web/",
        children: [
          "html/",
          "vue/",
          "react/",
        ],
      },
    ],
  },
  { // 后端知识
    text: "后端", "link": "/backend/", prefix: "/backend/",
    children: [
      "server/",
      "database/",
      "service/",
    ]
  },
  {
    text: "练习", icon: "book",
    children: [
      { text: "学习中心", icon: "lightbulb", link: "/learn.html" },
      { text: "学习路线", link: "/guide.html" },
      { text: "刷题训练", link: "/leetcode/training.html" },
      { text: "面试题", link: "/interview/" },
      { text: "LeetCode", link: "/leetcode/" },
      { text: "AI 编程审查练习", link: "/trending/ai/failure-output-driven-ai-coding-drill.html" },
    ],
  },
  { // 热门技术
    text: "热门", link: "/trending/", prefix: "/trending/",
    children: [
      "ai/",
      "blockchain/",
      "topic/",
    ]
  },
  {
    text: "Awesome", icon: "gift", link: "/awesome/", prefix: "/awesome/",
    children: [
      "general/",
      "ai/",
      "frontend/",
      "backend/",
      "programming/",
      "blockchain/",
      "tools/",
    ],
  },
  {
    text: "Digest", icon: "newspaper", link: "/digest/", prefix: "/digest/",
    children: [
      "daily/",
      "weekly/",
      "monthly/",
    ],
  },
]);
