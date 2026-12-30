export const paths = [
  {
    title: "从网址到首屏",
    goal: "定位缓存、连接和代理问题",
    items: [
      {
        path: "/programmer/network/dns-resolution.html",
        name: "域名解析",
        question: "旧记录 TTL 为 600 秒，切换后 60 秒就一定生效吗？",
        answer: "不一定。新 TTL 无法缩短已经缓存的旧答案，已有连接也可能复用。",
      },
      {
        path: "/programmer/network/tcp-congestion.html",
        name: "传输窗口",
        question: "窗口只有 200 kB，往返 80 毫秒，粗略上界是多少？",
        answer: "约 2.5 MB/s。先算每个往返能送多少字节。",
      },
      {
        path: "/programmer/network/0x01.http.html",
        name: "HTTP 缓存",
        question: "304 能否说明这次没有网络请求？",
        answer: "不能，条件请求收到了响应，省下的是正文传输。",
      },
      {
        path: "/programmer/network/http-multiplexing.html",
        name: "多路复用",
        question: "HTTP/2 的两个流为何可能一起停顿？",
        answer: "它们共享一条有序 TCP 字节流，前面的缺口会阻碍后续交付。",
      },
      {
        path: "/backend/server/web/nginx.html",
        name: "代理路径",
        question: "location 为 /api/ 时，proxy_pass 目标末尾的斜杠会改变什么？",
        answer: "带 URI 时替换匹配前缀，不带 URI 时通常保留原路径。",
      },
      {
        path: "/frontend/web/topic/browser.html",
        name: "浏览器绘制",
        question: "HTML 下载完就一定能看见首屏吗？",
        answer: "还要检查阻塞脚本、样式、主线程布局和绘制。",
      },
    ],
  },
  {
    title: "让列表保持流畅",
    goal: "区分线程、任务和界面状态",
    items: [
      {
        path: "/programmer/system/process-thread.html",
        name: "进程与线程",
        question: "一个线程等待磁盘时，同一核能做什么？",
        answer: "运行其他已就绪线程。唤醒只意味着具备运行资格。",
      },
      {
        path: "/programmer/system/cpu-scheduling.html",
        name: "调度",
        question: "缩短时间片一定能提高吞吐量吗？",
        answer: "不能，可能改善交互等待，却增加切换开销。",
      },
      {
        path: "/programming/topic/thread.html",
        name: "并发读写",
        question: "给读取、写入分别加锁，能否避免丢失更新？",
        answer: "读、判断和修改需要作为整体同步，否则两次读取仍可拿到同一旧值。",
      },
      {
        path: "/programming/lang/swift/advanced/concurrency.html",
        name: "并发版本",
        question: "先后选择 A、B、A，如何识别第一次 A 的旧结果？",
        answer: "每次选择分配独立版本号，提交结果前校验版本。",
      },
      {
        path: "/frontend/client/ios/basic/0x05.swiftui.html",
        name: "视图身份",
        question: "排序后草稿跟错行，先检查什么？",
        answer: "检查是否使用数组位置作为标识，改用稳定唯一的会话 ID。",
      },
      {
        path: "/frontend/client/flutter/basic/0x06.rendering.html",
        name: "Flutter 渲染",
        question: "一次 build 是否意味着整屏重新绘制？",
        answer: "配置、元素和渲染对象各自更新，构建与重绘次数不必相等。",
      },
    ],
  },
  {
    title: "数据库与一致性",
    goal: "追踪一条记录从写入到读取",
    items: [
      {
        path: "/backend/database/btree-pages.html",
        name: "B+ 树",
        question: "树高三层是否等于三次磁盘读取？",
        answer: "不是。内部页可能已缓存，读取正文也可能需要额外访问。",
      },
      {
        path: "/backend/database/composite-index.html",
        name: "联合索引",
        question: "两个消息时间相同，如何稳定翻页？",
        answer: "在时间后加唯一 ID，并同时保存这两个游标字段。",
      },
      {
        path: "/backend/database/transaction-isolation.html",
        name: "事务隔离",
        question: "两个并发请求如何争抢最后一个名额？",
        answer: "在一条更新中检查余额并扣减，只让实际更新成功的事务提交成员记录。",
      },
      {
        path: "/backend/database/mvcc-snapshots.html",
        name: "快照",
        question: "长事务怎样影响旧版本的回收？",
        answer: "仍可见旧版本的快照可能拖住回收边界。",
      },
      {
        path: "/backend/service/replica-consistency.html",
        name: "复制延迟",
        question: "提交成功后副本读不到新记录怎么办？",
        answer: "等待副本达到要求的重放位置，超时回主库或明确告知同步中。",
      },
      {
        path: "/programming/topic/cache.html",
        name: "缓存一致性",
        question: "更新后删除缓存为什么仍可能读到旧值？",
        answer: "先前的读取可能延迟回填，应按业务要求检查版本或回查权威数据。",
      },
    ],
  },
  {
    title: "把文件交付给用户",
    goal: "从分片恢复到事件投递",
    items: [
      {
        path: "/programming/topic/error.html",
        name: "超时与幂等",
        question: "创建请求超时可以确定服务端失败吗？",
        answer: "不能，按原操作 ID 查结果，必要时复用原 ID 重试。",
      },
      {
        path: "/backend/service/resumable-upload.html",
        name: "分片续传",
        question: "19 字节按 8 字节分片，最后一片有多长？",
        answer: "3 字节。完成时还要核对序号、长度和文件版本。",
      },
      {
        path: "/programming/topic/upload-clients.html",
        name: "客户端恢复",
        question: "第二片确认丢失后，进度按什么计算？",
        answer: "按服务端已确认的唯一分片计数，不能把重发字节叠加。",
      },
      {
        path: "/backend/service/notification-delivery.html",
        name: "事务发件箱",
        question: "事件发送成功但确认丢失，发件箱能独自去重吗？",
        answer: "仍可能再次投递，接收方需要识别业务事件 ID。",
      },
      {
        path: "/backend/service/queue-delivery.html",
        name: "消费确认",
        question: "每秒新增 80，消费 120，积压 12000 条要多久？",
        answer: "净消化每秒 40 条，需要 300 秒。",
      },
      {
        path: "/backend/service/traces.html",
        name: "链路追踪",
        question: "两项并行工作分别耗时 100 和 200 毫秒，等待两者要多久？",
        answer: "同时开始且无其他开销时约 200 毫秒，取较长分支。",
      },
    ],
  },
  {
    title: "算法中的状态选择",
    goal: "从边界推演到复杂度比较",
    items: [
      {
        path: "/programmer/core/algorithm/0x02.search.html",
        name: "二分查找",
        question: "在 1、3、5、7 中查找 4，插入点是多少？",
        answer: "零起始下标 2。未命中与插入位置是不同返回约定。",
      },
      {
        path: "/leetcode/solutions/two-pointer.html",
        name: "双指针",
        question: "原地去重为什么不会覆盖未读元素？",
        answer: "每读一项最多写一项，写入位置不会超过读指针。",
      },
      {
        path: "/leetcode/solutions/window-and-prefix.html",
        name: "窗口最大值",
        question: "较新的相同数值为什么可以替换旧值？",
        answer: "大小一样，新的位置更晚过期。",
      },
      {
        path: "/programmer/core/data-structure/0x10.heap.html",
        name: "堆与 Top K",
        question: "保留最大的三项，堆顶应该放什么？",
        answer: "放三项中最小的那个，堆顶就是下一项要超过的门槛。",
      },
      {
        path: "/programmer/core/data-structure/0x09.graph.html",
        name: "图遍历",
        question: "无权图 BFS 应在何时标记访问？",
        answer: "首次入队时标记，避免从两个前驱重复入队。",
      },
      {
        path: "/programmer/core/algorithm/0x08.dynamic-programming.html",
        name: "动态规划",
        question: "每枚硬币只能用一次，金额应怎样遍历？",
        answer: "处理每枚硬币时逆序遍历，防止当前硬币重复贡献。",
      },
    ],
  },
  {
    title: "从模型到可信问答",
    goal: "判断回答错误发生在哪个环节",
    items: [
      {
        path: "/trending/ai/01-foundation/token-context-budget.html",
        name: "上下文预算",
        question: "字数能否精确表示模型输入长度？",
        answer: "不能，需按分词器和实际模板测量，还要算上工具、历史和输出预留。",
      },
      {
        path: "/trending/ai/01-foundation/attention-transformer.html",
        name: "自注意力",
        question: "注意力权重最高的位置一定贡献最多吗？",
        answer: "不一定，还取决于对应的值向量，例如它可能为零。",
      },
      {
        path: "/trending/ai/01-foundation/embedding-similarity.html",
        name: "向量相似度",
        question: "为什么点积和余弦可能选出不同文章？",
        answer: "点积还受向量长度影响，单位化后才与余弦一致。",
      },
      {
        path: "/trending/ai/04-rag-eval/hybrid-retrieval.html",
        name: "混合检索",
        question: "重排能补回所有候选之外的资料吗？",
        answer: "不能，应先检查分块、词项和召回数量。",
      },
      {
        path: "/trending/ai/04-rag-eval/answer-evaluation.html",
        name: "回答评测",
        question: "检索找齐证据就能保证答对吗？",
        answer: "不能，需要逐项对照答案是否遗漏或歪曲了证据。",
      },
      {
        path: "/trending/ai/04-rag-eval/offline-rag-lab.html",
        name: "离线实验",
        question: "为什么修复漏检后还要重新评测？",
        answer: "缺失证据可能掩盖漏答或结论错误，固定一个变量后才能继续定位。",
      },
    ],
  },
];
