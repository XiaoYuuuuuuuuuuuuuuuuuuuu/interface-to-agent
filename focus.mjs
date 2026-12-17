// Stable ids are also keys in the reader's local backup.
const route = [
  [
    1,
    "Java 常用类与异常",
    "text builder numbers money time exception debug",
    "能解释输入为什么无效，并保留定位错误需要的上下文。",
  ],
  [
    1,
    "泛型与集合框架",
    "generic list hash hashspread treebin queue",
    "能按访问方式选集合，手推一次扩容或冲突查找。",
  ],
  [
    1,
    "接口与现代 Java",
    "interfaces lambda stream files reflect strategy",
    "能把业务规则和外部依赖分开，替换一种实现。",
  ],
  [
    1,
    "工程工具与测试",
    "build gitops testdesign",
    "能从干净检出运行测试，构造一个能复现缺陷的用例。",
  ],
  [
    1,
    "并发基础",
    "thread atomic monitor chm pool future",
    "能判断哪些数据共享，给并发调用设置容量与失败出口。",
  ],
  [
    1,
    "关系模型与 SQL",
    "rel crud nullsql join exists paging windowSql tx",
    "能独立写多表查询，解释重复行、空值与事务边界。",
  ],
  [
    1,
    "网络与 Web 服务",
    "network http spring beans proxy boot config mvc",
    "能沿一次 HTTP 请求解释依赖装配、代理和控制器的职责。",
  ],
  [
    1,
    "接口契约与权限",
    "dto errors session jwt",
    "能让服务端决定身份，测试未登录、越权和无效输入。",
  ],
  [
    1,
    "MyBatis 与事务",
    "mapper dynamic nplus txproxy",
    "能查出多余查询，用失败用例证明一组写入会一起回滚。",
  ],
  [
    1,
    "Redis 与缓存",
    "redis redisTypes ttl cachemiss",
    "能解释缓存缺失时的回源路径和并发代价。",
  ],
  [
    2,
    "Python 与服务开发",
    "py dict io async fastapi",
    "能写一个有参数校验、明确响应结构的服务。",
  ],
  [
    2,
    "模型接口与 Java 接入",
    "token model jclient springai sse retryai",
    "能替换模型提供方，处理空结果、超时和流中断。",
  ],
  [
    2,
    "上下文与向量索引",
    "budget prompt vector chunk embed vecstore",
    "能说明切片、预算、模型版本分别怎样改变检索结果。",
  ],
  [
    2,
    "检索增强与评测",
    "rag hybrid rerank eval metrics",
    "能区分召回失败和生成失败，用同一组问题比较两版结果。",
  ],
  [
    3,
    "工具与调用协议",
    "tool schema dispatch turns policy",
    "能把模型提议变成经过校验的调用，正确关联工具返回值。",
  ],
  [
    3,
    "状态与工作流",
    "state memory graph loopguard resume",
    "能解释中断恢复的位置，防止重复执行有副作用的操作。",
  ],
  [
    3,
    "权限与轨迹评测",
    "guard approval trajectory protocol",
    "能复现一次越权或循环提议，并验证执行端会安全停止。",
  ],
  [
    4,
    "并发原理与故障定位",
    "jmm cas aqs deadlock localctx reject",
    "能根据等待关系、队列与线程栈解释为什么请求被阻塞。",
  ],
  [
    4,
    "操作系统与 JVM",
    "schedule vmemory heap loading gc gclog",
    "能区分堆内持有、堆外增长和分配压力，说明验证方法。",
  ],
  [
    4,
    "网络与 I/O",
    "dns tcp connection tls nio",
    "能区分传输、连接、证书和消息解析故障。",
  ],
  [
    4,
    "MySQL 索引与事务",
    "btree index plan isolation mvcc locks logs",
    "能用执行计划和两条并发事务说明查询代价与写冲突。",
  ],
  [
    4,
    "缓存与分布式系统",
    "hotkey persist consistency lease events outbox limit",
    "能从重试、过期、崩溃三个方向检查一致性。",
  ],
  [
    4,
    "部署与性能分析",
    "deploy latency traceid capacity",
    "能复现慢请求，说明测量条件和可验证的优化结果。",
  ],
  [0, "可选复习", "syntax objects", "已有语法和面向对象基础可以跳过。"],
];
const extra = new Set(
  "reflect treebin windowSql resume protocol loading logs lease nio aqs vmemory".split(
    " ",
  ),
);
const core = new Set(
  "exception generic list hash hashspread queue thread atomic monitor chm pool rel crud join tx http spring beans proxy mvc session mapper txproxy redis cachemiss model vector rag eval metrics tool guard jmm cas deadlock reject heap gc tcp btree index plan isolation mvcc locks consistency events latency".split(
    " ",
  ),
);
const sql = new Set("crud nullsql exists paging windowSql".split(" "));
export function expand(chapters, lessons, rows, cases) {
  const variations = new Map(
    cases.map(([id, heading, question, answer]) => [
      id,
      { heading, question, answer },
    ]),
  );
  if (variations.size !== cases.length || cases.length !== rows.length)
    throw Error("课后变式数量不符");
  const byId = new Map(lessons.map((l) => [l.id, l]));
  for (const [
    id,
    title,
    scenario,
    theory,
    detail,
    code,
    out,
    explain,
    trace,
    exercise,
    yes,
    no,
    solution,
  ] of rows) {
    const variation = variations.get(id);
    if (!variation) throw Error("缺少变式 " + id);
    const phases = trace.split("→");
    if (byId.has(id) || phases.length !== 3) throw Error(id);
    byId.set(id, {
      id,
      title,
      scenario,
      theory,
      heading: variation.heading,
      variation,
      detail,
      code: code.replaceAll("~", "\n"),
      out: out.replaceAll("~", "\n"),
      explain,
      frames: phases.map((_, i) => phases.slice(0, i + 1).join(" → ")),
      steps: phases.map((phase, i) => [
        ["起点", "变化", "结果"][i],
        [scenario, detail.split("。")[0] + "。", explain][i],
      ]),
      error: solution,
      exercise,
      solution: yes + "。" + solution,
      quiz: [title, yes, no],
      summary: theory.split("^")[0].split("。").slice(-2).join("。"),
    });
  }
  chapters.length = lessons.length = 0;
  for (const [stage, title, path, goal] of route) {
    const ids = path.split(" "),
      chapter = chapters.length;
    chapters.push({ stage, title, ids, goal });
    for (const id of ids) {
      const l = byId.get(id);
      if (!l) throw Error("课程重复或缺失 " + id);
      l.lang ??= sql.has(id)
        ? "SQL"
        : stage === 3 || (stage === 2 && !["jclient", "springai"].includes(id))
          ? "Python"
          : "Java";
      const depth = !stage
        ? "可选复习"
        : extra.has(id)
          ? "按需深入"
          : core.has(id)
            ? "核心掌握"
            : "熟练使用";
      const prev = lessons.findLast(
        (x) => x.stage === stage && x.depth !== "按需深入",
      );
      lessons.push(Object.assign(l, { chapter, stage, depth, pre: prev?.id }));
      byId.delete(id);
    }
  }
  if (byId.size) throw Error("未编入目录 " + [...byId.keys()].join(","));
}
