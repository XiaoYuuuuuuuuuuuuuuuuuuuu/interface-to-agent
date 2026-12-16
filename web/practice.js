const quiz = Object.fromEntries(
  `text|引用与内容比较|6|4
builder|快照与可变对象|两行都带感叹号|只有第二行带
numbers|空值拆箱|抛出空指针异常|自动转成 0
time|日历日期|LocalDate|Instant
exception|异常后的控制流|页码 7 与读取结束|只输出页码
generic|通配符边界|可能是整数列表|Number 不接受小数
list|动态数组与下标|只允许 add|两者都允许
hash|哈希冲突|两个键都保留|覆盖旧值
queue|双端访问|B、C、A|B、A、C
interfaces|接口替换|传入新规则即可|必须改 Cart
build|单元测试|断言失败|测试通过
rel|主键选择|姓名可能重复|姓名不能存入数据库
join|连接与计数|作者 1 有 2 本，2 有 0 本|作者 2 消失
tx|提交与撤销|70|100
network|连接复用|可以复用|一定两次
http|会话与连接|有效 Cookie 可延续会话|一定消失
spring|依赖注入|可注入抛异常的替身|必须连库
mvc|参数绑定|绑定失败，查询不会执行|先查询再报错
mapper|代理与回滚|只打印日志无法触发回滚|代理会读日志
redis|缓存一致性|旧数据可能被读回缓存|缓存一定为空
py|运行时类型|调用 strip 时出错|自动转成字符串
dict|浅复制|两者共享列表|原字典不变
io|迭代器耗尽|重新打开或缓存结果|再次消费同一个迭代器
async|任务依赖|先取得 A 的结果|直接并发
fastapi|请求校验|422 与 200 空列表|都是 422
token|上下文预算|不够|还剩 4
model|证据校验|拒绝，原句不一致|接受，编号正确
vector|余弦相似度|不变，方向没变|排第一
rag|证据不足|拒答|引用 B-2
eval|评测分母|11/16|11/20
tool|契约与身份|执行端另做授权|仅靠参数格式校验
policy|工具预算|完成|停止
state|指代消歧|追问，不猜编号|默认取第一条
graph|条件路由|find|ask
guard|权限边界|检查响应与工具调用记录|只看状态码
protocol|协议边界|保留工具契约，调整适配器|全部重写
thread|堆对象共享|原数组仍为 7|原数组变成 9
atomic|互斥条件|不同实例不能互斥|只要加锁即可
pool|队列与扩容|新线程执行第三项|必定拒绝
gc|根可达性|仍然可达|立即回收
index|联合索引顺序|还要考虑 state|必然按 id 排
isolation|版本冲突|需重读并合并|直接加一即可
consistency|幂等作用域|按用户隔离|共享结果
events|事务与事件|正常隔离下不会|仍然发送
deploy|容器网络|回环地址指向自身|容器共享所有地址
latency|最近秩分位数|379|380
syntax|空数组|0|抛出异常
objects|实例别名|false 和 false|false 和 true`
    .split("\n")
    .map((s) => {
      let [id, ...a] = s.split("|");
      return [id, a];
    }),
);
// Each case supplies the body of one small operation. Results are checked for multiple inputs.
const tasks = {
  mvc: [
    "REST 接口的响应规则",
    "为查询单条记录的接口实现状态判断。编号不合法返回 400，未登录返回 401，不存在返回 404，非本人返回 403，本人访问返回 200。完整 HTTP 接口可在项目第 7 步实现，那里将 403 与 404 合并。",
    "Java",
    "for(int[] input:new int[][]{{0,1},{7,0},{8,1},{7,2},{7,1}}){\nint id=input[0],user=input[1],status; // 仅存在编号 7，属于用户 1\n",
    "// 根据 id 和 user 设置 status，user=0 表示未登录",
    "\nSystem.out.println(status);\n}",
    "if(id<=0) status=400;\nelse if(user==0) status=401;\nelse if(id!=7) status=404;\nelse status=user==1?200:403;",
    "400\n401\n404\n403\n200",
  ],
  text: [
    "规范搜索键",
    "把 s 去掉两边空白并转成小写，存入 key。",
    "Java",
    'for(String s : new String[]{" Java "," SQL"," AI  "}) {\n',
    "String key = /* 填写表达式 */ ;",
    "\nSystem.out.println(key);\n}",
    "String key = s.strip().toLowerCase(Locale.ROOT);",
    "java\nsql\nai",
  ],
  list: [
    "维护候选名单",
    "把 x 插入 names 的下标 1，然后移除末项。",
    "Java",
    'for(String x : List.of("B","D")) {\nvar names = new ArrayList<>(List.of("A","C","F"));\n',
    "names.add(/* 位置和值 */);\n// 删除最后一项",
    "\nSystem.out.println(names);\n}",
    "names.add(1,x);\nnames.remove(names.size()-1);",
    "[A, B, C]\n[A, D, C]",
  ],
  hash: [
    "碰撞键的词频",
    "对每个 word 累加次数。Aa 和 BB 哈希相同，请独立统计。",
    "Java",
    'Map<String,Integer> counts=new HashMap<>();\nfor(String word: List.of("Aa","BB","Aa")){\n',
    "counts.merge(/* 键、初值、加法 */);",
    '\n}\nSystem.out.println(counts.get("Aa"));\nSystem.out.println(counts.get("BB"));',
    "counts.merge(word,1,Integer::sum);",
    "2\n1",
  ],
  exception: [
    "输入校验",
    "把 input 转为正数，空白、非法或非正值返回 1。",
    "Java",
    'for(String input:List.of(" 7 ","0","oops","-2")){\nint page;\n',
    "// 用 try / catch 给 page 赋值",
    "\nSystem.out.println(page);\n}",
    "try { page = Math.max(1,Integer.parseInt(input.strip())); }\ncatch(NumberFormatException ex){ page=1; }",
    "7\n1\n1\n1",
  ],
  interfaces: [
    "学生成绩管理",
    "把每名学生最高分写进 best，再按姓名打印达到 60 的学生和分数。",
    "Java",
    'Map<String,Integer> best=new TreeMap<>();\nString[] names={"Lin","Chen","Lin","Xu"};\nint[] grades={40,92,78,52};\n',
    "// 合并重复姓名，再输出 姓名=成绩",
    "",
    'for(int i=0;i<names.length;i++)best.merge(names[i],grades[i],Math::max);\nbest.forEach((name,score)->{if(score>=60)System.out.println(name+"="+score);});',
    "Chen=92\nLin=78",
  ],
  tx: [
    "选课统计",
    "给 3 号学生新增 Java 选课，成绩为 95，提交后按 id 排序，列出学生姓名与选课数 n。",
    "SQL",
    "",
    "BEGIN;\n-- 补写 INSERT、COMMIT 和查询",
    "",
    "BEGIN;\nINSERT INTO scores VALUES(3,'Java',95);\nCOMMIT;\nSELECT s.name, COUNT(c.sid) n FROM students s LEFT JOIN scores c ON c.sid=s.id GROUP BY s.id,s.name ORDER BY s.id;",
    "影响行数 1\nname  n\n林  2\n周  1\n许  1",
  ],
  redis: [
    "给只读接口加缓存",
    "根据 id 查询 db，用 cache 缓存存在的值。每次查库递增 reads，缺失返回 404。",
    "Java",
    'var db=Map.of(7,"Java");\nvar cache=new HashMap<Integer,String>();\nint reads=0;\nfor(int id:new int[]{7,7,8}){\nString result;\n',
    "// 先查 cache，再查 db",
    "\nSystem.out.println(result);\n}\nSystem.out.println(reads);",
    'result=cache.get(id);\nif(result==null){\n  reads++;\n  result=db.getOrDefault(id,"404");\n  if(db.containsKey(id)) cache.put(id,result);\n}',
    "Java\nJava\n404\n2",
  ],
  fastapi: [
    "搜索接口的核心函数",
    "实现 find(q,limit)，忽略大小写，按原顺序返回最多 limit 项。",
    "Python",
    'books=["Java","JavaScript","SQL"]\n',
    "def find(q,limit):\n    pass",
    '\nprint(find("java",1))\nprint(find("Z",2))',
    "def find(q,limit):\n    return [x for x in books if q.lower() in x.lower()][:limit]",
    "['Java']\n[]",
  ],
  eval: [
    "文档问答助手",
    "对型号和关键词同时匹配，命中时返回 编号:原文，否则返回资料不足。",
    "Python",
    'docs=[("B1","B","蓝灯预热"),("A1","A","蓝灯就绪")]\n',
    "def answer(model,word):\n    pass",
    '\nprint(answer("A","蓝灯"))\nprint(answer("C","蓝灯"))\nprint(answer("B","红灯"))',
    'def answer(model,word):\n    for key,m,t in docs:\n        if model==m and word in t: return key+":"+t\n    return "资料不足"',
    "A1:蓝灯就绪\n资料不足\n资料不足",
  ],
  graph: [
    "只读工具路由",
    "未指定编号时追问，预算不足时停止，否则读取。",
    "Python",
    "",
    "def route(id,budget):\n    pass",
    "\nfor args in [(None,1),(7,0),(7,2)]: print(route(*args))",
    'def route(id,budget):\n    if id is None: return "追问"\n    return "读取" if budget>0 else "停止"',
    "追问\n停止\n读取",
  ],
  protocol: [
    "控制工具权限",
    "仅放行工具 read 且参数恰好包含正整数 id 的调用。",
    "Python",
    "",
    "def allow(name,args):\n    pass",
    '\nfor n,a in [("read",{"id":7}),("write",{"id":7}),("read",{"id":True}),("read",{"id":1,"owner":2})]: print(allow(n,a))',
    'def allow(name,args):\n    return name=="read" and set(args)=={"id"} and type(args["id"]) is int and args["id"]>0',
    "True\nFalse\nFalse\nFalse",
  ],
  gc: [
    "多窗口售票",
    "三个窗口各尝试售票 10 次，只有剩余票数大于 0 时扣票并累计售出数。让检查与扣减互斥。",
    "Java",
    "int[] tickets={7,0};\nRunnable sell=()->{\nfor(int i=0;i<10;i++){\n",
    "// tickets[0] 是余票，tickets[1] 是销量",
    "\n}};\nvar windows=List.of(new Thread(sell),new Thread(sell),new Thread(sell));\nwindows.forEach(Thread::start);\nfor(var w:windows)w.join();\nSystem.out.println(Arrays.toString(tickets));",
    "synchronized(tickets){\n  if(tickets[0]>0){tickets[0]--;tickets[1]++;}\n}",
    "[0, 7]",
  ],
  events: [
    "重复通知去重",
    "按接收顺序打印首次出现的事件编号。",
    "Java",
    'Set<String> done=new HashSet<>();\nfor(String id:List.of("e1","e2","e1","e3","e2")){\n',
    "// 仅首次打印",
    "\n}",
    "if(done.add(id))System.out.println(id);",
    "e1\ne2\ne3",
  ],
  latency: [
    "比较两批延迟",
    "按最近秩求每组 P95，保存为 int p。",
    "Java",
    "for(int[] times:List.of(new int[]{7,90,2},new int[]{6,3,2,5,9,12,15,7,8,9,8,3,18,25,70,3,2,3,8,5})){\n",
    "int p;\n// 计算分位数",
    "\nSystem.out.println(p);\n}",
    "Arrays.sort(times);\nint p=times[(int)Math.ceil(times.length*.95)-1];",
    "90\n25",
  ],
};
export { quiz, tasks };
