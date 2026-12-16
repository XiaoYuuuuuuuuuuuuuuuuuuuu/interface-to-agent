export const java = "src/main/java/lab/App.java",
  junit = "src/test/java/lab/AppTest.java",
  py = "ai/app.py",
  flow = "ai/flow.py";
export const holes = {
  "4-1": [
    java,
    "void login(",
    '        throw new UnsupportedOperationException("请补登录身份校验");',
  ],
  "4-2": [
    java,
    "Ticket create(HttpSession",
    '        throw new UnsupportedOperationException("请补创建");',
  ],
  "4-3": [
    java,
    "Ticket detail(HttpSession",
    '        throw new UnsupportedOperationException("请补详情");',
  ],
  "4-4": [
    java,
    "List<Ticket> list(HttpSession",
    '        throw new UnsupportedOperationException("请补分页");',
  ],
  "4-5": [
    java,
    "public void close(",
    '        throw new UnsupportedOperationException("请补事务写入");',
  ],
  "4-6": [
    java,
    "    @Transactional\n    public void fail",
    "    // 在这里恢复事务边界\n    public void fail",
    "replace",
  ],
  "4-7": [
    junit,
    'var path="/tickets/',
    '// TODO 在这里增加成功详情断言\n        var path="/tickets/',
    "replace",
  ],
  "5-1": [
    java,
    "where id=#{id} and owner=#{who}",
    "where id=#{id} /* TODO 补归属 */",
    "replace",
  ],
  "5-2": [
    java,
    "Map<String,String> manual(",
    '        throw new UnsupportedOperationException("请补缓存");',
  ],
  "5-3": [
    java,
    'return Map.of("text",source,"via","fallback");',
    "throw unavailable; // TODO 缓存失败时仍返回公共说明",
    "replace",
  ],
  "5-6": [java, "device,(page-1L)*10", "null,(page-1L)*10", "replace"],
  "6-5": [py, "def search(", "    return []  # 补关键词检索"],
  "6-7": [
    java,
    '    @PostMapping("/ask")',
    '    // TODO 在这里加 lookup\n    @PostMapping("/ask")',
    "replace",
  ],
  "6-8": [
    py,
    "def search(",
    '    return [r for r in rows if r["topic"] in x.q]  # 补设备过滤',
  ],
  "7-2": [
    py,
    "def fixture(",
    '    raise NotImplementedError("返回 answer 与 source")',
  ],
  "7-3": [py, "def real(", '    raise NotImplementedError("替换适配器")'],
  "8-2": [py, "def recall(", "    return []  # 建立本地向量索引并查询"],
  "8-3": [py, "def generate(", '    return dict(answer="待判断",source=None)'],
  "9-1": ["ai/evaluate.py", "def report(", "    pass  # 补评测循环"],
  "10-2": [
    java,
    "Ticket t=tickets.get(who,p.ticketId());",
    "Ticket t=null; // TODO 先授权，再取工单",
    "replace",
  ],
  "10-3": [
    java,
    'if(answer==null || answer.containsKey("tool")) throw new ResponseStatusException(BAD_GATEWAY);',
    "// TODO 拒绝额外工具请求",
    "replace",
  ],
  "11-1": [
    flow,
    "def getTicketStatus(",
    '    """请求 Java 按会话查询一条工单。"""\n    raise NotImplementedError()',
  ],
  "11-2": [
    flow,
    "for n in ('respond','manual','status','clarify'): g.add_edge(n,END)",
    "for n in ('respond','manual','status'): g.add_edge(n,END)\n# TODO 连接追问结束边",
    "replace",
  ],
  "11-3": [flow, "def choose(", '    return "clarify"  # 补意图识别和会话指代'],
  "12-1": [
    "ai/test_ai.py",
    "def test_document(",
    '    raise NotImplementedError("验证坏文档")',
  ],
  "13-2": [
    java,
    " and state in ('OPEN','IN_PROGRESS')",
    " /* 补原子状态条件 */",
    "replace",
  ],
  "14-3": [
    java,
    "Ticket create(long who",
    '        throw new UnsupportedOperationException("请实现幂等");',
  ],
  "16-2": [
    java,
    'where owner=#{who} "+',
    'where 1=1 /* 请检查权限 */ "+',
    "replace",
  ],
};
export function blank(text, [file, marker, body, method]) {
  text = text.replaceAll("\r\n", "\n");
  const i = text.indexOf(marker);
  if (i < 0) throw Error("没有找到 " + marker);
  if (method === "replace") return text.replace(marker, body);
  if (file.endsWith(".py")) {
    const a = text.indexOf("\n", i);
    return (
      text.slice(0, a) +
      "\n" +
      body +
      "\n" +
      text.slice(a).replace(/^\n(?:[ \t].*\n|\n)*/, "\n")
    );
  }
  const a = text.indexOf("{", i);
  let d = 1,
    j = a;
  while (d && ++j < text.length) {
    if (text[j] == "{") d++;
    if (text[j] == "}") d--;
  }
  return text.slice(0, a + 1) + "\n" + body + "\n    " + text.slice(j);
}
