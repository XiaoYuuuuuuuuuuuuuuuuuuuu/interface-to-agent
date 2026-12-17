import {
  setup,
  settingsView,
  fox,
  relic,
  scene,
  glow,
  preview,
  mapPage,
  mountMap,
} from "./world.js";
import { studio } from "./studio.js";
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const {
  modules: mods,
  exams,
  chapters,
  lessons,
  topics,
  algorithms,
  workshop,
} = await fetch("/data").then((r) => r.json());
const all = mods.flatMap((m) => m.list).concat(algorithms),
  find = (id) => all.find((x) => x.id == id),
  num = (n) => String(n).padStart(2, "0");
const stages = [
  "Java 后端基础",
  "Python 与 AI 应用",
  "AI Agent 工程化",
  "深入后端与系统设计",
];
const key = "lab.study.v1",
  fresh = {
    version: 1,
    id: "1-1",
    values: {},
    scroll: {},
    jobs: [],
    history: [],
  };
history.scrollRestoration = "manual";
let db = JSON.parse(localStorage.getItem(key) || "null") || fresh,
  v = db.values;
let page,
  cur,
  pending,
  timer,
  scrollTimer,
  q = "",
  filter = "topics",
  section = "Java",
  draw = 0,
  showing = false;
const themeKey = "lab.reader.appearance";
const root = document.documentElement;
root.dataset.theme =
  localStorage.getItem(themeKey) === "night" ? "night" : "day";
setup(root);
const themeButton = () =>
  root.dataset.theme === "night"
    ? icon("theme", "切换到日间模式", "sun")
    : icon("theme", "切换到夜间模式", "moon");
const icons = {
  home: "M3 10 12 3 21 10V20H15V14H9V20H3Z",
  history: "M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l3 2",
  path: "M6 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM18 21a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM8.5 5.5H17a3.25 3.25 0 0 1 0 6.5H7a3.25 3.25 0 0 0 0 6.5h8.5",
  sun: "M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
  moon: "M21 13.5A9 9 0 1 1 10.5 3 7.5 7.5 0 0 0 21 13.5Z",
  monitor: "M2 4H22V17H2ZM12 17V21M7 21H17",
  server: "M3 4H21V10H3ZM3 14H21V20H3ZM7 7h1m-1 10h1",
  data: "M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12a8 3 0 1 0 16 0V6M4 12a8 3 0 0 0 16 0",
  model: "M12 2L15 9 22 12 15 15 12 22 9 15 2 12 9 9Z",
  layers: "M12 2L2 7 12 12 22 7ZM2 12L12 17 22 12M2 17L12 22 22 17",
  coffee:
    "M4 10h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5ZM16 11h2a3 3 0 0 1 0 6h-2M7 6C5 4 9 4 7 2m5 4c-2-2 2-2 0-4M3 22h16",
  book: "M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21",
  box: "M12 2L3 7V17L12 22L21 17V7ZM3 7L12 12L21 7M12 12V22M7 5L16 10",
  code: "M7 7L2 12L7 17M17 7L22 12L17 17M14 4L10 20",
  job: "M3 7H21V20H3ZM8 7V4H16V7M3 11Q12 16 21 11M12 12V15",
  map: "M3 5L9 3L15 5L21 3V19L15 21L9 19L3 21ZM9 3V19M15 5V21",
  gear: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 12H8.1M12 12H12.1M16 12H16.1",
  down: "M6 9L12 15L18 9",
  right: "M9 6L15 12L9 18",
  note: "M14 5H4V21H20V11M10 14L11 10L19 2L22 5L14 13ZM8 17H15",
  light:
    "M9 18H15M10 21H14M9 15C9 13 5 12 5 8A7 7 0 1 1 19 8C19 12 15 13 15 15Z",
  list: "M9 6H21M9 12H21M9 18H21M3 6H4M3 12H4M3 18H4",
  close: "M5 5L19 19M5 19L19 5",
  panel: "M3 4H21V20H3ZM15 4V20",
  copy: "M9 9H21V21H9ZM15 5V3H3V15H5",
  check: "M4 12L9 17L20 6",
  save: "M6 3H18V21L12 17L6 21Z",
  flag: "M5 22V3Q10 1 14 4L21 3V14Q16 16 12 13L5 14",
  arrow: "M3 12H21M14 5L21 12L14 19",
  cloud:
    "M7 18H5A4 4 0 0 1 5 10A7 7 0 0 1 19 9A5 5 0 0 1 19 18H17M9 16L11 18L16 12",
  search: "M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L21 21",
  flask: "M8 3H16M10 3V10L4 19Q3 21 6 21H18Q21 21 20 19L14 10V3M8 14H16",
  chat: "M4 4H20V17H10L5 21V17H4Z",
};
const I = (name, w = 18) =>
  `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
const esc = (x) =>
  String(x ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const btn = (a, t, c = "", ic = "") =>
  `<button data-act="${esc(a)}" class="${c}">${ic ? I(ic) : ""}${t}</button>`;
const icon = (a, t, i, c = "") =>
  `<button title="${t}" aria-label="${t}" data-act="${a}" class="icon ${c}">${I(i, 20)}</button>`;
const fold = (t, b, open = false) =>
  `<details ${open ? "open" : ""}><summary>${t}${I("down", 16)}</summary>${b}</details>`;
const field = (k, ph = "", rows = 3, cls = "") =>
  `<textarea placeholder="${esc(ph)}" aria-label="${esc(ph || k)}" data-k="${k}" rows="${rows}" class="${cls}">${esc(v[k])}</textarea>`;
const input = (k, ph) =>
  `<input aria-label="${esc(ph)}" placeholder="${esc(ph)}" data-k="${k}" value="${esc(v[k])}">`;
const check = (k, t) =>
  `<label class="check"><input type="checkbox" data-k="${k}" ${v[k] ? "checked" : ""}>${esc(t)}</label>`;
const select = (k, options, def = "") =>
  `<select data-k="${k}" aria-label="${esc(k)}">${options.map((x) => `<option ${(v[k] || def) == x ? "selected" : ""}>${esc(x)}</option>`).join("")}</select>`;
const status = (id) => +v["s" + id] || 0;
const toast = (t) => {
  clearTimeout(timer);
  $("#toast").textContent = t;
  $("#toast").hidden = false;
  timer = setTimeout(() => ($("#toast").hidden = true), 3500);
};
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(db));
    return true;
  } catch {
    toast("浏览器空间不足，请立即导出备份");
    return false;
  }
}
function pretty(s) {
  return esc(s).replace(
    /(\/\/[^\n]*|&quot;.*?&quot;|\b(?:public|class|static|int|void|return|if|new|for|while|else|def|from|import|yield|boolean|var|long|true|false|null)\b|\b(?:String|Main|System|List|Map|Ticket|Integer|Query)\b|\b\d+\b)/g,
    (x) =>
      `<span class="${x.startsWith("//") ? "comment" : x.startsWith("&") ? "str" : /^[A-Z]/.test(x) ? "type" : "kw"}">${x}</span>`,
  );
}
function code(s, name = "示例", number = true) {
  return `<div class="code"><div class="codebar"><span>${name.endsWith(".java") ? I("coffee", 18) : I("code", 16)} ${esc(name)}</span>${btn("copy", "复制", "copy", "copy")}</div><pre class="${number ? "lines" : ""}"><code>${s
    .split("\n")
    .map((l) => `<span class="line">${pretty(l)}</span>`)
    .join("\n")}</code></pre></div>`;
}
let flow = 0,
  step = 0,
  demo = 0,
  phase = 0,
  careerTab = 0,
  exam = 0;
const flows = [
  [
    [
      "浏览器",
      "POST /tickets/7/close + Cookie",
      "Java 收到关闭请求",
      "没有会话返回 401",
      "检查是否沿用登录 Cookie",
    ],
    [
      "Java 服务",
      "会话 A 与编号 7",
      "带 owner 的查询",
      "不属于 A 返回 404",
      "用 B 的独立会话复测",
    ],
    [
      "MySQL",
      "id=7 且 owner=A 且未关",
      "条件更新影响一行",
      "影响零行时返回 409",
      "查当前状态和受影响行数",
    ],
    [
      "MySQL",
      "7 与 CLOSED",
      "插入历史，提交事务",
      "写失败则状态回滚",
      "比对历史条数与状态",
    ],
    [
      "Java 服务",
      "事务提交结果",
      "返回 200",
      "响应丢失，客户端结果未知",
      "先查详情，避免盲目重试",
    ],
  ],
  [
    [
      "浏览器",
      "设备 E01 报错怎么处理",
      "POST /agent 到 Java",
      "登录失效",
      "核对会话",
    ],
    [
      "Java 服务",
      "可信身份与问题",
      "请求 Python /plan",
      "超时终止",
      "检查连接、读超时和 trace",
    ],
    [
      "Python",
      "问题和当前设备",
      "提议 manual(E01)",
      "缺型号先追问",
      "检查路由候选，不猜设备",
    ],
    [
      "Java 服务",
      "结构化提议",
      "白名单验证，调用 /finish",
      "未知工具拒绝",
      "检查工具名和参数，单号另走授权",
    ],
    [
      "向量库",
      "E01 + 报错",
      "召回 E01-1 等三段",
      "缺少依据时拒答",
      "核对切片与真实型号",
    ],
    [
      "模型适配器",
      "有效原文与问题",
      "模拟摘录 F7 检查滤网",
      "编造来源必须拒绝",
      "核对 id 与原文",
    ],
    [
      "Python",
      "摘录、标题、段号",
      "带引用的 JSON",
      "重复工具提议终止",
      "检查调用预算",
    ],
    [
      "Java 服务",
      "校验后的结果",
      "返回答案及 E01-1",
      "下游失败明确提示",
      "按 trace 定位失败阶段",
    ],
  ],
];
const demos = [
  [
    "哈希查找",
    "找 7 ，桶数 4",
    "7 % 4 = 3，定位桶 3",
    "先遇到 3，哈希冲突，equals 为假",
    "再遇到 7，返回 E01",
  ],
  [
    "索引扫描",
    "行序列 A关、A开、B关、B开",
    "查询 B 开，无索引扫描四行",
    "联合索引先定位 B 的范围",
    "再定位 OPEN，只读匹配的索引项",
  ],
  [
    "缓存命中",
    "GET E01 → 未命中",
    "读取源，写入缓存并设置 TTL 300",
    "再次请求 → 命中缓存",
    "更新源并删除键，下次回源",
  ],
  [
    "Top-K",
    "[1,0] 对 A[2,0] B[1,1] C[0,1]",
    "K=1　A 1.00",
    "K=2　A 1.00 · B 0.71",
    "K=3　A 1.00 · B 0.71 · C 0.00，末项相关性不足",
  ],
  [
    "工具循环",
    "“它修好了吗” → 无上下文，追问",
    "提供单号 7 → 提议 getTicketStatus(7)",
    "Java 确认属于本人，仅返回 OPEN",
    "本轮预算耗尽 → 回复未关闭，再提工具则终止",
  ],
];
function project() {
  let seq = flows[flow],
    r = seq[step],
    d = demos[demo];
  return `<p>${flow ? "设备手册的一次问答，沿用 Java 的会话。" : "关闭工单时，沿事务观察状态和历史的变化。图中 MySQL 表示数据库，早期版本用 H2 执行。"}</p><div class="graph flow-${flow}">${["浏览器", "Java 服务", "MySQL", "Python", "向量库", "模型适配器"].map((x, i) => (!seq.some((y) => y[0] === x) ? `<span class="node mutedNode">${x}</span>` : btn("node:" + i, x, (x == r[0] ? "lit" : seq.slice(0, step).some((y) => y[0] == x) ? "used" : "") + " node", ["monitor", "server", "data", "code", "layers", "model"][i]))).join("")}</div><div class="flex">${seq.map((x, i) => btn("step:" + i, i + 1, i == step ? "primary" : "soft")).join("")}</div><h2>${r[0]}</h2><dl>${["输入", "输出", "失败时", "如何排查"].map((x, i) => `<dt>${x}</dt><dd>${r[i + 1]}</dd>`).join("")}</dl>${btn("step:" + ((step + 1) % seq.length), step == seq.length - 1 ? "重新跟踪" : "下一步", "primary", "arrow")}`;
}
const roles = ["Java 后端", "AI 应用"],
  levels = ["尚未尝试", "需要提示", "独立完成"],
  types = ["笔试", "现场改需求", "现场排错", "AI 加试", "项目追问"];
function advice() {
  let missing = [
    ["show", "先保留一个可以冷启动的项目演示。"],
    ["unknown", "用空文件独立完成一道陌生题。"],
    ["debug", "复现一次故障，保留修复前后的证据。"],
  ].find(([k]) => !v[k]);
  return missing ? missing[1] : "可开始试投后端。按实际岗位资格核对到岗要求。";
}
function mock() {
  const [t, name, body, ans, m] = exams[exam],
    k = "exam" + exam;
  return `<div class="flex">${types.map((x, i) => btn("type:" + (i + 1), x, +t == i + 1 ? "primary" : "soft")).join("")}</div><div class="flex">${exams.map(([j, n], i) => (j == t ? btn("exam:" + i, n, i == exam ? "sel" : "quiet") : "")).join("")}${t == 3 ? btn("random", "随机抽取", "soft") : ""}</div>
<h2>${name}</h2>${t == 1 ? "<p>任选 A 或 B 组，每组两题。在空文件关闭补全，先说限制和朴素做法，再独立实现并测空值、极端值和复杂度。另一组用于复测。</p>" : ""}
<div class="call">${esc(body)}</div>${field(k + "answer", "写下独立解答，或记录本地测试输入输出…", 5)}${fold("核对参考要点", `<p>${esc(ans)}</p>` + jump(relatedBook[m - 1]))}<div class="flex">${select(k + "level", levels)}${btn("timer", "自选计时", "soft")}<span id="clock"></span></div>${field(k + "proof", "具体证据，例如测试命令、失败日志、提交号", 2)}
${btn("attempt", "保存本次自测", "primary")}${btn("retest", "重新作答 · 清空当前草稿", "quiet")}<div id="advice"></div>
${fold("历次自测记录", db.history.map((x, i) => `<p>${esc(exams[x.id][1])} · ${esc(x.level)}　${esc(x.proof)}</p>${fold("当时的解答", `<p>${esc(x.answer)}</p>`)}`).join("") || "还没有保存记录。")}`;
}
function career() {
  let tab = ["专项模拟", "证据与简历", "职位对照与投递"];
  return `<div class="flex">${tab.map((t, i) => btn("career:" + i, t, careerTab == i ? "sel" : "quiet")).join("")}</div>
${
  careerTab == 0
    ? mock()
    : careerTab == 1
      ? `<h2>个人证据</h2>${[
          ["show", "项目能独立演示"],
          ["unknown", "能独立完成部分陌生题"],
          ["debug", "能讲清一次真实排错"],
          ["api", "独立加接口、写 SQL 和权限测试"],
          ["explain", "能解释项目选择和计算机基础"],
          ["eval", "检索评测与拒答记录"],
          ["tool", "工具权限和异常回归"],
          ["real", "完成真实接口联调"],
        ]
          .map(([k, t]) => check(k, t))
          .join(
            "",
          )}<p id="decision">${advice()}</p>${field("proof", "演示、自己查错、设计取舍、实测优化的证据路径")}<p>仅模拟时写“完成流程与合约测试，真实联调待验证”。</p>${roles.map((x, i) => `<h2>${x}简历</h2>${field("cv" + i, "个人练习 · 实验室报修助手\n问题与使用者\n我独立做了…\n验证方式与局限…\n仅了解…", 6)}`).join("")}${field("lab", "可公开的课题组问题或经同意的脱敏试用反馈")}<h2>口述演练</h2>${field("intro", "90 秒介绍和 5 分钟深入讲解")}`
      : jobs()
}`;
}
function jobs() {
  return `<h2>先核对资格</h2><div class="form">${["最早到岗（研二下）", "每周可出勤天数", "持续月数", "毕业届别（2029 届）"].map((t, i) => `<label>${t}${input("profile" + i, t)}</label>`).join("")}</div><p>能提前面试和能立即到岗分开确认。以下只记录你粘贴的职位。基础缺口优先，个别岗位才提到的框架留作选学。</p><div class="flex">${roles.map((r, i) => btn("add:" + i, "新增" + r + "职位", "soft")).join("")}</div>
${roles
  .map(
    (r, i) =>
      `<h2>${r}</h2>${
        db.jobs
          .filter((x) => x.role == i)
          .map((x) => {
            let k = "job" + x.id;
            return fold(
              esc(v[k + "name"] || "新职位") +
                " · " +
                esc(v[k + "status"] || "对照中"),
              `<div class="form">${["到岗要求", "每周要求", "月数要求", "届别限制", "允许提前面试？", "可立即到岗？", "公司 / 职位", "职位来源"].map((p, j) => input(k + (j == 6 ? "name" : j), p)).join("")}</div>${field(k + "jd", "粘贴公开职位描述")}${field(k + "req", "硬性要求、加分项、对应模块、已有证据与缺口")}${btn("match:" + x.id, "从描述定位相关课程", "soft")}<div id="match${x.id}"></div><div class="flex">${select(k + "fit", ["待核对", "资格匹配", "待补证据", "资格不符"])}${select(k + "status", ["对照中", "已投递", "笔试", "面试", "已结束"])}</div>${field(k + "feedback", "投递记录、真实反馈与调整")}`,
              !v[k + "name"],
            );
          })
          .join("") || "<small>暂无本地职位记录</small>"
      }`,
  )
  .join(
    "",
  )}<p>无面试先复核资格、方向与简历，笔试卡住练陌生题，项目被问住补对应实验。既有记录会保留。</p>`;
}

const dlg = $("dialog");
function modal(body) {
  dlg.innerHTML = icon("close", "关闭", "close", "close") + body;
  dlg.showModal();
  dlg.scrollTop = 0;
}
const settings = () =>
  settingsView() +
  `<h2>本地数据与备份</h2><p>数据保存在当前浏览器中。清理浏览器数据或换浏览器前，请导出 JSON。文件写入网站目录下的 backups 文件夹，不会上传到外部。</p>${btn("export", "导出 JSON 备份", "primary")}<p id="savedPath"></p><h3>从备份恢复</h3><input type="file" accept=".json" id="import"><p id="check"></p><p>请勿在笔记、草稿或职位描述里存放密钥、内部资料和真实用户数据。</p>`;
function valid(x) {
  const obj = (o) => !!o && Object.getPrototypeOf(o) === Object.prototype;
  return (
    obj(x) &&
    Object.keys(x).sort().join() === "history,id,jobs,scroll,values,version" &&
    x.version === 1 &&
    typeof x.id == "string" &&
    !!find(x.id) &&
    obj(x.values) &&
    Object.entries(x.values).every(
      ([k, y]) =>
        /^[a-zA-Z][\w-]*$/.test(k) &&
        !Object.hasOwn(Object.prototype, k) &&
        ["string", "number", "boolean"].includes(typeof y) &&
        (!/^s\d+-|^sa\d/.test(k) || [0, 1, 2, 3].includes(y)),
    ) &&
    obj(x.scroll) &&
    Object.entries(x.scroll).every(
      ([k, y]) => find(k) && Number.isFinite(y) && y >= 0,
    ) &&
    Array.isArray(x.jobs) &&
    x.jobs.every(
      (j) => obj(j) && Number.isSafeInteger(j.id) && [0, 1].includes(j.role),
    ) &&
    Array.isArray(x.history) &&
    x.history.every(
      (t) =>
        obj(t) &&
        Number.isInteger(t.id) &&
        !!exams[t.id] &&
        levels.includes(t.level) &&
        typeof t.proof == "string",
    )
  );
}
document.addEventListener("input", (e) => {
  const el = e.target,
    k = el.dataset.k;
  if (k) {
    v[k] = el.type == "checkbox" ? el.checked : el.value;

    const ok = save();
    if ($("#saveState"))
      $("#saveState").textContent = ok ? "已保存在本机" : "未保存，请导出";
    if ($("#decision")) $("#decision").textContent = advice();
  }
  if (el.id == "search") {
    q = el.value;
    $("#results").innerHTML = results();
  }
});
document.addEventListener("change", async (e) => {
  const el = e.target;
  if (el.id === "learned" && cur && !cur.no) {
    const k = "learned_" + cur.id;
    const previous = v[k];
    v[k] = el.checked;
    if (!save()) {
      if (previous === undefined) delete v[k];
      else v[k] = previous;
      el.checked = previous === true;
    } else study.refresh();
    return;
  }
  if (el.id == "import") {
    pending = null;
    $("#check").textContent = "";
    try {
      let file = el.files[0];
      if (file.size > 24000000) throw Error();
      const x = JSON.parse(await file.text());
      if (!valid(x)) throw Error();
      pending = x;
      $("#check").innerHTML =
        "校验通过，恢复后会覆盖当前学习和求职记录。" +
        btn("restore", "确认覆盖并恢复", "primary");
    } catch {
      $("#check").textContent = "备份格式或版本无效，原记录已保留。";
    }
  }
});
let interval;
const pageIcons = {
  home: "home",
  courses: "book",
  algorithms: "code",
  project: "box",
  interview: "chat",
};
const shelfTitle = (name) =>
  `<div class="caption">${I(pageIcons[page])}${name}${page === "courses" ? btn("page:map", "地图", "link", "map") : ""}</div>`;
const header = () =>
  `<header><button class="skip" data-act="skip">跳到正文</button><div class="head"><button class="brand" data-act="page:home"><svg viewBox="0 0 48 48" width="41" height="41" aria-hidden="true"><path d="M2 17Q17 17 24 27Q31 17 46 17L44 37Q32 36 24 42Q16 36 4 37Z" fill="var(--jade)"/><path d="M7 21L8 32Q18 32 24 38Q30 32 40 32L41 21M24 38V28" stroke="var(--paper)" fill="none" stroke-width="2"/><path fill="#dc9224" d="M24 1 Q25 11 35 12Q26 13 24 23 Q22 13 13 12Q22 11 24 1M10 5l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"/></svg>从接口到智能体</button><nav aria-label="主导航">${pages.map(([k, t]) => `<button data-act="page:${k}" ${page === k || (page === "map" && k === "home") ? 'aria-current="page" class="active"' : ""}>${I(pageIcons[k])}${t}</button>`).join("")}</nav><div class="actions"><button class="icon find" data-act="search" aria-label="搜索" aria-keyshortcuts="Control+k" title="搜索 (Ctrl+K)">${I("search", 19)}<span>搜索</span><kbd>Ctrl K</kbd></button>${icon("notebook", "笔记与收藏", "note")}${themeButton()}${icon("settings", "阅读设置与数据备份", "gear")}</div></div></header>`;

const pages = [
  ["home", "学习首页"],
  ["courses", "系统课程"],
  ["algorithms", "算法专区"],
  ["project", "项目实战"],
  ["interview", "面试准备"],
];
const outcomes = [
  "从集合与异常处理起步，用 Spring 和数据库开发接口。",
  "用 Python 编写服务，理解模型调用、向量检索、引用与评测。",
  "让模型按约定调用工具，处理上下文、权限、异常与停止条件。",
  "深入 JVM 与并发，分析数据库和分布式系统的性能瓶颈。",
];
const relatedBook =
  "text hash join mvc redis fastapi model rag eval tool graph protocol atomic index deploy latency".split(
    " ",
  );
const catalog = {
  courses: lessons,
  algorithms: [...topics, ...algorithms],
  project: workshop,
};
const scope = (id) =>
  Object.keys(catalog).find((k) => catalog[k].some((l) => l.id === id));
const entry = (id) => catalog[scope(id)]?.find((l) => l.id === id);
const main = lessons.filter((l) => l.stage),
  review = lessons.filter((l) => !l.stage);
const stageName = (l) => stages[l.stage - 1] || "Java 语法复习";
const jump = (id, t = entry(id).title, c = "link", ic = "") =>
  btn("go:" + id, esc(t), c, ic);
// Only mark unambiguous code in explanatory text. Escape every fragment,
// including the matched expressions, before building the paragraph.
const codeTerms =
  /(\b(?:ArrayList|HashMap|HashSet|LinkedList|StringBuilder|String|Optional|LocalDateTime|ConcurrentHashMap|ThreadLocal|CompletableFuture|equals|hashCode|toLowerCase|strip|compareTo|putIfAbsent|computeIfAbsent|instanceof|synchronized|volatile|null|finally|final)\b|(?<![=<>!])==(?!=))/g;
const prose = (s) =>
  s
    .split(codeTerms)
    .map((part, i) =>
      i % 2
        ? `<code class="inlineCode" translate="no">${esc(part)}</code>`
        : esc(part),
    )
    .join("");
const paragraphs = (s) =>
  s
    .split("^")
    .map((x) => `<p>${prose(x)}</p>`)
    .join("");
const output = (s) => `<pre class="output">${esc(s)}</pre>`;
const recent = () =>
  String(v.recent || "")
    .split(",")
    .filter((id) => scope(id) === "courses");
const current = (k) =>
  catalog[k]?.find((l) => l.id === v["current_" + k]) ||
  (k === "algorithms" ? algorithms.find((l) => l.id === db.id) : null) ||
  catalog[k]?.[0];
const units = ["Java 后端系统", "AI 知识库", "AI Agent", "综合优化与部署"];
const dots = (s) => `<span class="eyebrow">${s}</span>`;
const tab = (a, t, on) => btn(a, t, on ? "sel" : "quiet");
const study = studio({
  values: () => v,
  save,
  lessons,
  stages,
  chapters,
  I,
  esc,
  btn,
  modal,
  code,
  toast,
  nav,
});
const horizon = `<svg class="surf" viewBox="0 0 1440 44" preserveAspectRatio="none" aria-hidden="true">
  <path opacity=".45" d="M0 22Q185 -12 490 23T1000 26Q1230 5 1440 12V44H0Z"/>
  <path d="M0 28C222 -3 383 20 580 31S960 41 1100 26 1310 4 1440 24V44H0Z"/>
</svg>`;

// Prefer wrapping coordinated phrases together on narrow screens.
function displayTitle(title) {
  return title
    .split(/(?=与)/u)
    .map((part) => `<span>${esc(part)}</span>`)
    .join("");
}

function jobGuide() {
  const routes = [
    [
      "写出第一个可靠的 Java 接口",
      "集合与异常读完后，可以边写工单接口边学数据库和 Spring。让 AI 帮搭骨架，自己写归属判断和失败测试。",
      "session",
      "w7",
    ],
    [
      "把接口讲到并发场景",
      "先想两个请求同时到达会怎样，再证明历史只写一次。想投 Java 后端时，可以提前读第四阶段的事务与索引。",
      "mvcc",
      "w21",
    ],
    [
      "让 AI 回答有依据",
      "用同一批问题比较两种检索方式。挑一个错例，分清是没搜到、选错了，还是回答没有原文支持。",
      "metrics",
      "w16",
    ],
    [
      "把模型建议限制在授权范围",
      "从只读工具开始。遇到越权、缺参数或重复调用，解释程序会在哪里停下。",
      "dispatch",
      "w18",
    ],
  ];
  return fold(
    "求职导读 · Java 后端 + AI 应用",
    "<p>四个问题可以帮你决定先读哪一部分。能独立说明取舍、改代码并验证结果时，就可以按需要跳读。</p>" +
      routes
        .map(
          ([title, why, lesson, project]) =>
            `<h3>${title}</h3><p>${why}</p><div class="choices">${jump(lesson, "读原理 · " + entry(lesson).title)}${jump(project, "看实战 · 第 " + project.slice(1) + " 步")}</div>`,
        )
        .join(""),
  );
}
function home() {
  const c = current("courses"),
    read = recent().length > 0;
  const intro = [
    "先读原理，再运行示例。基本语法和面向对象可以选读。",
    "跟着演示学数据结构和算法，用 Java 练习解题。",
    "在 IDEA 从零搭建实验室智能报修与知识库助手。",
    "按主题复习，用追问练习讲清思路和取舍。",
  ]
    .map((s, i) => {
      const [key, title] = pages[i + 1];
      return btn(
        "page:" + key,
        `<span><b>${title}</b>${s}</span>${I("right", 16)}`,
        "guideLine",
        pageIcons[key],
      );
    })
    .join("");
  const books = stages
    .map((s, i) => {
      const first = main.find((l) => l.stage === i + 1);
      return btn(
        "go:" + first.id,
        `${relic(i)}<span><b>${s}</b><small>${outcomes[i]}</small></span>${I("right", 17)}`,
        "direction",
      );
    })
    .join("");
  const recentList = read
    ? `<section class="history"><h2>${I("history", 22)}最近浏览</h2>${recent()
        .map((id) => {
          const lesson = entry(id);
          return btn(
            "go:" + id,
            `<span>${esc(lesson.title)}<small>${esc(chapters[lesson.chapter].title)}</small></span>${I("right", 16)}`,
            "recent",
          );
        })
        .join("")}${study.digest()}</section>`
    : "";
  return `<main class="home">
    <section class="sanctum">
    <div class="painting" aria-hidden="true"><div class="fireflies">${glow}</div>${fox(0)}</div>
    <div class="wrap"><div class="invitation">
      ${dots(I("book", 18) + stageName(c) + I("right", 14) + chapters[c.chapter].title)}
      <h1>${displayTitle(c.title)}</h1>
      <p>${read ? I("history", 17) + "上次读到　" + esc(v["at_" + c.id] || "开篇") : "从 Java 出发，逐步学会开发后端服务与 AI 应用。"}</p>
      <div class="doors">${btn("go:" + c.id, (read ? "继续学习" : "开始学习") + I("arrow", 20), "primary")}${btn("page:map", "学习地图", "exploreMap", "map")}</div>
    </div></div>${horizon}</section>
    <div class="wrap overview">
      <section class="library"><div><div class="routeHeading"><h2>学习路线</h2>${jump("syntax", "选读 · Java 语法复习", "link", "book")}</div>
        <div class="volumes">${books}</div></div>
        <div class="vista"><div class="routeHeading"><h2>探索地图</h2>${study.home()}</div>${preview(c.stage || 1)}</div>
      </section>
      <div class="below${read ? " returning" : ""}">
        ${recentList}
        <section class="guide">
          <h2>${I("light", 23)}${read ? "使用指南" : "第一次来，从这里开始"}</h2>
          <p>核心掌握的内容，试着独立解释和实现。熟练使用的内容，可以查文档或请 AI 辅助，自己验证结果。按需深入的内容遇到再读。</p>
          <div class="ways">${intro}</div>${jobGuide()}
        </section>
      </div>

    </div>
  </main>`;
}

function banner(index) {
  return page === "courses"
    ? scene(index)
    : scene({ project: 2, algorithms: 1, interview: 3 }[page] || 4, "quests");
}
function chapterTitle(title, scene) {
  return `<div class="chapterTitle">${banner(scene)}<h1>${displayTitle(title)}</h1></div>`;
}
const groupList = (title, body, open) =>
  `<details class="group" ${open ? "open" : ""}><summary>${title}${I("down", 15)}</summary>${body}</details>`;
function item(l, label = l.title) {
  return jump(
    l.id,
    (l.depth === "按需深入" ? "选读 · " : "") + label,
    "item " + (l === cur ? "chosen" : ""),
    l.no && status(l.id) === 3 ? "check" : "",
  );
}
function bookTree() {
  return chapters
    .map(
      (c, i) =>
        ((!i || c.stage !== chapters[i - 1].stage) && c.stage
          ? `<h3><span class="chapterNo volume-${c.stage}">${num(c.stage)}</span>${stages[c.stage - 1]}</h3>`
          : "") +
        groupList(
          c.title,
          c.ids.map((id) => item(entry(id))).join(""),
          cur.chapter === i,
        ),
    )
    .join("");
}
function pager(arr, label = "节") {
  const i = arr.indexOf(cur),
    link = (l, d) =>
      l
        ? btn(
            "go:" + l.id,
            `<span><small>${d}一${label}</small>${esc(l.title)}</span>`,
            "turn",
          )
        : "<span></span>";
  return `<div class="pager">${link(arr[i - 1], "上")}${link(arr[i + 1], "下")}</div>`;
}
const mark = (id, txt = "收藏") =>
  btn(
    "fav:" + id,
    v["fav_" + id] ? "已收藏" : txt,
    v["fav_" + id] ? "quiet kept" : "quiet",
    "save",
  );
function learnedControl(l) {
  if (l.no) return "";
  return `<label class="learnedControl"><input type="checkbox" id="learned" ${study.learned(l) ? "checked" : ""}>已学习</label>`;
}
function reader(name, desc, tree, body, foot = "") {
  let heads = [...body.matchAll(/<h2>([^<]+)<\/h2>/g)].map((x) => x[1]);
  return `<div class="reading ${page}"><aside class="shelf" aria-label="${name}目录">${shelfTitle(name)}${tree}</aside><main class="paper"><div class="toolRow">${btn("catalog", "目录", "quiet menu", "list")}${dots(desc.replace("　/　", I("right", 14)))}<div class="flex">${heads.length ? icon("sections", "本页内容", "panel", "sections") : ""}${learnedControl(cur)}${mark(cur.id)}${btn("note", "笔记", "quiet", "note")}</div></div><article>${chapterTitle(cur.title, page === "algorithms" ? 2 : page === "project" ? 4 : cur.stage || 1)}${body}</article>${foot}</main><aside class="toc">${heads.length ? `<details open><summary class="caption">${I("list", 17)}本页内容${I("down", 14)}</summary><button class="anchor" data-act="heading:-1">开篇</button>` + heads.map((t, i) => btn("heading:" + i, t, "anchor")).join("") + "</details>" : ""}</aside></div>`;
}
const cells = (arr, at = -1) =>
  `<div class="cells">${arr.map((x, i) => `<span class="${at === i ? "lit" : ""}">${esc(x)}</span>`).join("")}</div>`;
const frames = [
  ["5 2 / 4 2", "2 5 / 2 4", "2 → 2 4 5", "2 2 4 5"],
  ["∅", "2→0", "2→0 7→?", "[0,1]"],
  ["0 1 0 3", "0 1 0 3", "1 · 0 3", "1 3 · ·", "1 3 0 0"],
  ["a", "a b", "b", "b a"],
  ["1 3 5 7", "1 3 ｜ 5 7", "1 3 ｜ ｜ 5 7", "插入点 2"],
  ["∅ ← 1 → 2 → 3", "1 ︱ 2 → 3", "2 → 1 ︱ 3", "3 → 2 → 1"],
  [")", ") ]", ")", "∅"],
  ["1", "1 → 2", "1 3", "1 3 2"],
  ["3", "1 3", "3 5", "5 5"],
  ["1..3 3..6 8..9", "1..3 + 3..6", "1..6", "1..6 8..9"],
  ["0:1", "0:1 1:1", "0:2 1:1", "0:2 1:2"],
  ["1 → 2", "1 2 ↓ 4", "1 2 4 ← 3", "1 2 4 3"],
  ["✓0 01", "✓0 01", "✓0 0✓", "2"],
  ["1 _", "1 2", "_ _", "2 1"],
  ["1", "1 1", "1 1 2", "1 1 2 3", "1 1 2 3 5"],
  ["最低7 收益0", "最低1 收益0", "最低1 收益4", "最低1 收益4", "最低1 收益5"],
  ["1", "1 2", "2 1", "1 3"],
];

function explore(id) {
  const range = (label, min, max, val) =>
    `<label>${label}<input type="range" min="${min}" max="${max}" value="${val}"></label>`;
  const controls = {
    text: '<label>试着修改原文<input type="text" maxlength="60" value=" Java "></label>',
    vector: range("查询向量与横轴的夹角", 0, 90, 0),
    latency: range("最慢一次响应（毫秒）", 12, 250, 100),
    token: range("引用资料使用的词元数", 0, 110, 70),
    numbers:
      '<label>试着输入一个页码<input type="text" maxlength="15" value=" 07 "></label>',
    rag: '<label>查询的设备<select><option>A</option><option>B</option><option>C</option></select></label><label><input type="checkbox" checked>保留 A 手册</label>',
    pool: range("同时到达的任务数", 0, 6, 3),
    atomic: '<label><input type="checkbox">让两个线程在锁内完成读和写</label>',
  };
  return controls[id]
    ? `<div class="experiment">${controls[id]}<output aria-live="polite"></output></div>`
    : "";
}
function simulate() {
  const e = $(".experiment");
  if (!e) return;
  const x = e.querySelector("input,select"),
    val = x.value,
    n = Number(val);
  let html = "";
  switch (cur.id) {
    case "text": {
      const k = val.trim().toLowerCase();
      html =
        output(
          `原文 [${val}]　长度 ${val.length}\n检索键 [${k}]　与 java 内容相同？${k === "java"}`,
        ) +
        "<small>在浏览器中近似演示。特殊空白与 Unicode 大小写以 Java 运行结果为准。</small>";
      break;
    }
    case "numbers":
      html = output(
        !/^[+-]?\d+$/.test(val.trim()) || n > 2147483647 || n < -2147483648
          ? "不是可解析的十进制 int"
          : n < 1
            ? "可解析，但页码必须大于 0"
            : `页码 ${n} → 每页 10 条 → 偏移 ${(n - 1) * 10}（用 long 计算）`,
      );
      break;
    case "vector": {
      const angle = (n * Math.PI) / 180,
        score = [
          ["A", Math.cos(angle)],
          ["B", Math.cos(Math.PI / 4 - angle)],
          ["C", Math.sin(angle)],
        ].sort((a, b) => b[1] - a[1]);
      html = `<svg viewBox="0 0 300 165" role="img" aria-label="查询向量与三个候选的方向"><path d="M25 140V12 M25 140H167 M25 140L114 51" stroke="var(--muted)" stroke-width="1.5" fill="none"/><path d="M25 140L${25 + 105 * Math.cos(angle)} ${140 - 105 * Math.sin(angle)}" stroke="var(--jade)" stroke-width="5" stroke-linecap="round"/><g fill="currentColor" font-size="13"><text x="35" y="18">C</text><text x="122" y="47">B</text><text x="173" y="145">A</text><text x="204" y="30">q · ${n}°</text>${score.map(([name, s], i) => `<text x="204" y="${60 + i * 27}" fill="${i < 2 ? "var(--jade)" : "currentColor"}">${name}　${s.toFixed(3)}</text>`).join("")}</g></svg><small>按方向绘制单位向量。绿色线是 q，当前前两名为 ${score[0][0]} 和 ${score[1][0]}。</small>`;
      break;
    }
    case "token":
      html = output(
        `已用 20 + 12 + ${n} = ${32 + n} / 128\n${n >= 96 ? "没有输出空间，请缩短资料。" : "可生成 " + Math.min(40, 96 - n) + " 个词元（输出上限 40）"}`,
      );
      break;
    case "latency":
      html = output(
        `最慢一次 ${n} ms → P95 ${n} ms　平均值 ${((79 + n) / 10).toFixed(1)} ms`,
      );
      break;
    case "pool":
      html = output(
        `${n} 项同时到达，第一项尚未结束\n执行 ${Math.min(n, 1)}　排队 ${n >= 2 ? 1 : 0}　拒绝 ${Math.max(n - 2, 0)}`,
      );
      break;
    case "atomic":
      html = output(
        x.checked
          ? "A 读 0 → A 写 1 → B 读 1 → B 写 2\n结果 2"
          : "A 读 0 → B 读 0 → A 写 1 → B 写 1\n这种交错下结果为 1",
      );
      break;
    case "rag":
      html = output(
        val === "B"
          ? "[B-2] 蓝灯预热"
          : val === "A" && e.querySelector("input").checked
            ? "[A-1] 蓝灯就绪"
            : "资料不足，不采用其他型号的说明。",
      );
  }
  e.querySelector("output").innerHTML = html;
}
document.addEventListener("input", (e) => {
  if (e.target.closest(".experiment")) simulate();
});

function illustration(l, i) {
  if (l.quiz) return cells(l.frames[i].split(" → "), i);
  if (l.frames) return cells(l.frames[i].split(" "));
  if (l.id === "text")
    return `<div class="objects">${[
      "raw, alias → A「 Java 」",
      "strip() → B「Java」",
      "key → C「java」",
      "other → D「java」",
    ]
      .slice(0, i + 1)
      .map((x) => `<code>${x}</code>`)
      .join("")}</div>`;
  if (topics.includes(l)) return cells(frames[topics.indexOf(l)][i].split(" "));
  return "";
}
function diagram(l, i = Number(v["frame_" + l.id]) || 0) {
  if (!Number.isInteger(i) || !l.steps[i]) i = 0;
  const seq = l.steps;
  return `<section class="figure" ${l.quiz ? 'data-model="sequence"' : ""}><div class="track">${seq.map(([name], n) => btn("frame:" + n, `<small>${num(n + 1)}</small>${esc(name)}`, n === i ? "live" : n < i ? "passed" : "")).join("")}</div>${illustration(l, i)}<div class="frame" aria-live="polite">${esc(seq[i][1])}</div><div class="control">${i ? btn("frame:" + (i - 1), "上一步", "quiet") : ""}<small>${i + 1} / ${seq.length}</small>${btn("frame:" + ((i + 1) % seq.length), i === seq.length - 1 ? "重新演示" : "下一步", "soft", "arrow")}</div></section>`;
}
function runner(l) {
  if (l.lang === "Java")
    return fold(
      "在本机运行 · Demo.java",
      `<p>在 IDEA 的 Java 17 工程中新建 Demo 类，用下面的内容替换文件，点击 main 左侧运行。也可以在同目录执行 java Demo.java。</p>` +
        code(
          `import java.util.*;\nimport java.time.*;\nimport java.net.*;\nimport java.util.concurrent.*;\nimport java.util.concurrent.atomic.*;\n\npublic class Demo {\n    public static void main(String[] args) throws Exception {\n${l.code
            .split("\n")
            .map((x) => "        " + x)
            .join("\n")}\n    }\n}`,
          "Demo.java",
        ),
    );
  const guide = {
    SQL: "代码区使用独立的 SQLite 内存库。也可以在空的 SQLite 练习库按顺序执行，注意与 MySQL 的语法差异。",
    JUnit:
      "在含 spring-boot-starter-test 的 Maven 工程中保存为 src/test/java/NameTest.java，运行 mvn -Dtest=NameTest test。",
    Spring:
      "在 Spring Boot Web 项目启动类的包下创建 Titles.java。导入 org.springframework.web.bind.annotation.* 并添加 validation starter。在 HTTP 客户端设置 Content-Type 为 application/json。",
    MyBatis:
      "以已配置 MyBatis 与数据源的 Spring Boot 项目为例。导入 org.apache.ibatis.annotations.*，创建 item(id INT PRIMARY KEY,n INT) 并插入 (7,1)。在容器注入的 Stock 上连续调用两次。",
    Redis:
      "在独立的本机练习实例里打开 redis-cli，按顺序输入。运行前确认示例键未被占用。",
    Graph:
      "在 Python 3.12 虚拟环境安装项目 repair/ai/graph.txt 的依赖，保存为 demo.py，运行 python demo.py。",
    FastAPI:
      "在 Python 3.12 虚拟环境安装 fastapi 与 uvicorn。保存为 demo.py，执行 python -m uvicorn demo:app，打开 http://127.0.0.1:8000/docs，在 POST /find 试下方三组请求。",
    Python:
      "把代码存为 UTF-8 编码的 demo.py，在该目录执行 python demo.py，使用 Python 3.12。",
  };
  return fold(
    "运行环境与操作",
    paragraphs(
      guide[l.lang] ||
        "在独立的 MySQL 8 练习库新建查询窗口，按顺序执行各句。每次运行使用空库，避免同名表冲突。",
    ),
  );
}
function audit(l) {
  const x = l.review;
  if (!x) return "";
  return fold(
    "审查 AI 生成的代码 · " + esc(x.q),
    code(x.snippet, "待审查片段", true) +
      paragraphs("先想一个能让这段代码出错的输入或调用顺序。") +
      fold(
        "问题、修复与回归测试",
        paragraphs(x.a + "^" + x.fix) +
          '<p class="asideText">' +
          esc(x.test) +
          "</p>" +
          jump(x.project, "关联实战 · " + entry(x.project).title),
      ),
  );
}
function lesson() {
  let l = cur;
  return reader(
    "系统课程",
    stageName(l) + I("right", 14) + chapters[l.chapter].title,
    bookTree(),
    `<p class="scopeLine"><strong>${l.depth}</strong> <span>本章目标　${esc(chapters[l.chapter].goal)}</span></p><p class="lead">${esc(l.scenario)}</p>
 <h2>核心原理</h2>${paragraphs(l.theory)}
 <h2>${esc(l.heading)}</h2>${paragraphs(l.detail)}
 <h2>交互实验</h2>${study.lab(l)}${["text", "rag", "pool", "atomic"].includes(l.id) ? "" : explore(l.id)}
 ${l.quiz ? diagram(l) : fold("逐步推演", diagram(l), !study.lab(l))}
 <h2>代码示例</h2>${study.editor(l)}${runner(l)}
 ${l.snippet ? fold(l.snippet.name, code(l.snippet.source, l.snippet.name, true) + paragraphs(l.snippet.note)) : ""}
 ${fold("示例输出与解读", output(l.out) + paragraphs(l.explain))}
 ${study.question(l)}
 <h2>常见误区</h2><p class="asideText">${esc(l.error)}</p>
 ${fold("自由作答与参考思路", paragraphs(l.variation?.question ?? l.exercise) + field("try_" + l.id, "写下思路或代码，可留空") + fold("参考思路", paragraphs(l.variation?.answer ?? l.solution)))}
 ${study.challenge(l)}
 <h2>知识小结</h2><p>${esc(l.summary)}</p><div id="signals">${study.feedback(l)}</div>${audit(l)}`,
    pager(l.stage ? main : review) +
      (l.stage && main[main.indexOf(l) + 1]?.depth === "按需深入"
        ? jump(
            main.slice(main.indexOf(l) + 1).find((x) => x.depth !== "按需深入")
              .id,
            "略过选读，继续主线",
            "link",
            "arrow",
          )
        : "") +
      (!l.stage ? jump("text", "回到主线起点") : ""),
  );
}

const isWrong = (l) => v["retry" + l.id] ?? [1, 2].includes(status(l.id));
const problems = (t) => t.nos.map((no) => entry("a" + no));
function algoTree() {
  let by = topics.find((t) => t.nos.includes(cur.no)) || cur;
  const rows =
    filter === "topics"
      ? topics
          .map(
            (l, i) =>
              item(l, num(i + 1) + "　" + l.title) +
              (l === by
                ? `<div class="sub">${problems(l)
                    .map((x) => item(x, x.no + " " + x.title))
                    .join("")}</div>`
                : ""),
          )
          .join("")
      : (filter === "star" ? [...topics, ...algorithms] : algorithms)
          .filter(
            (l) =>
              filter === "all" ||
              (filter === "wrong" ? isWrong(l) : v["fav_" + l.id]),
          )
          .map((l) => item(l, l.no ? l.no + " " + l.title : l.title))
          .join("");
  return `<div class="flex">${[
    ["topics", "专题"],
    ["all", algorithms.length + " 题"],
    ["wrong", "错题"],
    ["star", "收藏"],
  ]
    .map(([k, t]) => tab("filter:" + k, t, k === filter))
    .join(
      "",
    )}</div>${rows || `<div class="empty">${fox(7)}<p>暂时没有记录。</p></div>`}`;
}
function algo() {
  let l = cur;
  if (l.no) {
    const t = topics.find((t) => t.nos.includes(l.no));
    return reader(
      "算法专区",
      "LeetCode　/　" + l.no,
      algoTree(),
      `${jump(t.id, "回顾专题 · " + t.title)}<p class="lead">${esc(l.goal)}</p>
 <h2>输入与输出</h2>${output(l.sample)}<p>边界情况　${esc(l.edge)}</p><a href="https://leetcode.cn/problems/${l.slug}/" target="_blank" rel="noreferrer">查看力扣原题 ↗</a>
 <h2>Java 练习</h2><p>可以在本机新建 Solution.java，补全方法后执行 javac -encoding UTF-8 Solution.java 和 java Solution，对照下方题解检查边界。</p>
 ${study.algorithm(l)}${field("draft" + l.id, "写下你的思路或 Java 代码…", 5, "mono")}
 ${fold("提示一", paragraphs(l.h1))}${fold("提示二", paragraphs(l.h2))}
 <h2>题解与推演</h2>${fold("展开解题过程与 Java 实现", paragraphs(l.trace) + code(l.solution, "Solution.java", true) + paragraphs(l.cost) + paragraphs(l.error))}
 <div class="flex">${btn("wrong", isWrong(l) ? "移出错题" : "加入错题", "soft", "flag")}${btn("solved", status(l.id) === 3 ? "已掌握 · 撤销" : "已掌握", "quiet", "check")}${status(l.id) === 3 ? fox(6) : ""}</div>`,
      pager(problems(t), "题"),
    );
  }
  let i = topics.indexOf(l),
    example = entry("a" + (i === 4 ? "35" : l.nos[0]));
  return reader(
    "算法专区",
    "数据结构与算法　/　专题 " + num(i + 1),
    algoTree(),
    `<p class="lead">${esc(l.concept)}</p><h2>解题思路</h2>${paragraphs(l.analysis)}<h2>过程演示</h2><p>输入　${esc(l.input)}</p>${diagram(l)}
 <h2>Java 实现</h2>${example ? paragraphs(example.goal) + code(example.answer, "Java") + output(example.sample) + paragraphs(example.trace) + paragraphs(example.cost) : code(find("1-5").answer, "Java") + fold("笔试补充 · 标准输入与输出", paragraphs("每行第一个数 n 表示接下来的整数个数，输出这一行不同整数的数量。将下方代码置于 main 中，导入 java.io.* 和 java.util.*，在方法签名添加 throws IOException。输入 3 7 7 9 将输出 2。") + code(find("2-6").answer, "Java")) + study.algorithm(l)}
 <h2>常见误区</h2><p class="asideText">${esc(l.error)}</p>${
   example
     ? `<h2>专题练习</h2>${problems(l)
         .map((x) =>
           jump(
             x.id,
             x.no + "　" + x.title,
             "recent",
             status(x.id) === 3 ? "check" : "code",
           ),
         )
         .join("")}`
     : ""
 }`,
    pager(topics, "专题"),
  );
}
function labTree() {
  return (
    `<p>实验室智能报修与知识库助手</p>` +
    units
      .map((title, i) =>
        groupList(
          num(i + 1) + "　" + title,
          workshop
            .map((x, j) =>
              x.stage === i + 1 ? item(x, num(j + 1) + "　" + x.title) : "",
            )
            .join(""),
          cur.stage === i + 1,
        ),
      )
      .join("")
  );
}
const components = { 3: 0, 10: 2, 14: 3, 19: 4, 23: 1 };

function adapters() {
  const java = `import java.net.*;
import java.net.http.*;
import java.time.Duration;

class Direct {
    public static void main(String[] args) throws Exception {
        var request = HttpRequest.newBuilder(
            URI.create("http://127.0.0.1:18322/v1/chat/completions"))
            .timeout(Duration.ofSeconds(3))
            .header("Content-Type","application/json")
            .POST(HttpRequest.BodyPublishers.ofString(
                """
                {"model":"demo","messages":[{"role":"user","content":"E01 F7"}]}
                """)).build();
        var reply = HttpClient.newHttpClient().send(
            request, HttpResponse.BodyHandlers.ofString());
        System.out.println(reply.statusCode());
        System.out.println(reply.body());
    }
}`;
  return (
    fold(
      "选读 · Java 直调和 Python 适配的区别",
      paragraphs(
        "在 ai 运行 python -m uvicorn mock:app --port 18322。把下面的代码存成 Direct.java，在另一终端运行 java Direct.java。应看到 200 和含 fixture 的消息。这个固定端点只演示请求与响应外层，不执行检索。",
      ) +
        code(java, "Direct.java") +
        paragraphs(
          "直接调用少一跳，但 Java 需要处理提供商协议和响应校验。由 Python 封装检索和引用时，Java 只依赖问答契约。项目沿用后者。",
        ),
    ) +
    fold(
      "选读 · 替换模拟模型",
      paragraphs(
        '先读 app.py 的 real 与 generate。需要真实联调时，在独立 Python 服务进程中配置 MODEL_KEY、MODEL 与 USE_REAL=yes。只使用支持 JSON 响应的模型。请求会把问题和候选原文发给外部接口并可能计费，请仅使用练习资料，不把密钥写入文件或笔记。^重启该进程，在 /docs 的 POST /answer 提交 {"q":"E02 F7"}，核对 mode 为 real、来源为 E02-1、原句与手册一致。分开记录真实调用和固定响应的结果。网络等待可能超过 Java 端的 2.5 秒预算，先在 Python 端观察耗时。^清除该进程的三个环境变量并重启，确认 mode 回到 fixture。evaluate.py 使用固定生成器，不能用它推断真实模型的支持率。',
      ),
    )
  );
}

function liveGuide() {
  return fold(
    "选读 · 真实 Embedding、引用校验与工具调用",
    paragraphs(
      "第 20 步起的 ai/live.py 是与离线服务并列的实验。先在 ai 目录激活本项目的 Python 环境，安装 graph.txt，运行 python -m pytest -q test_live.py。这些测试用本地替身检查错误引用、向量维度、超时和越权提议，不需要密钥。^如需联调，在单独终端配置 MODEL_BASE（兼容接口的 HTTPS 基址，含版本路径）、MODEL_KEY、MODEL 和 EMBED_MODEL。对话模型要支持 JSON 对象和工具调用。只使用演示手册和虚构问题。下列步骤会把资料及问题发送给供应商，可能产生费用。不要把密钥放进代码、网页笔记或 Git。",
    ) +
      code(
        "python live.py\npython -m uvicorn live:app --host 127.0.0.1 --port 18321",
        "在 ai 目录逐条执行，先停止占用此端口的离线示例",
      ) +
      paragraphs(
        '第一次命令应输出 Indexed 24，向量保存在练习工程 data/manuals.sqlite。更换模型或手册后重建。打开 http://127.0.0.1:18321/docs，在 /answer 试 {"q":"E01 F7"}，检查是否给出 E01-1 和原文。再试 E09，应该拒答。引用校验只能证明原文一致，不能证明回答切题。^在 /plan 试 {"q":"查工单7"}。只接受与原文编号一致的只读提议，模糊追问会要求澄清。服务端仍需在 Java /agent 按会话检查所有者。模型响应慢于 Java 超时时会失败，先分别测量各段。^需要对比时，先用 python evaluate.py 看离线基线，再运行 python live.py --evaluate。后者会对开发集逐条发起真实请求，比较同一批问题的 Hit@3、支持回答、正确拒答及延迟。保留失败案例。结束后关闭该终端，重新启动 app:app 即可恢复离线流程。',
      ),
  );
}
function lab() {
  const l = cur,
    n = workshop.indexOf(l) + 1,
    d = demos[components[n]];
  return reader(
    "项目实战",
    units[l.stage - 1] + "　/　第 " + num(n) + " 步",
    labTree(),
    `<p class="lead">${esc(l.intro)}</p><div class="prereq">前置知识${l.prereqs.map((p) => jump(p)).join("")}</div>
 <h2>操作步骤</h2><ol>${l.tasks.map((t) => `<li>${esc(t)}</li>`).join("")}</ol>
 ${l.flow !== undefined ? `<h2>请求路径</h2><div id="flow">${project()}</div>` : ""}
 ${d ? `<h2>${d[0]}演示</h2><div class="call" id="component">${d[phase + 1]}</div>${btn("phase", phase === d.length - 2 ? "重置" : "推进一步", "soft")}` : ""}
 ${l.files.length ? `<h2>本步代码</h2><p>路径从练习仓库根目录算起。展开查看改动后的完整文件，其余文件沿用上一步。</p>${l.files.map(([p, s]) => fold(p, code(s, p, true))).join("")}` : ""}
 <h2>运行与观察</h2>${code(l.cmd, n === 4 ? "SQL · 在练习库执行" : "PowerShell · 逐条执行")}${paragraphs(l.out)}
 <h2>遇到问题</h2><p class="asideText">${esc(l.error)}</p>
 ${(l.reviews || [])
   .map((id) => {
     const x = entry(id).review;
     return fold(
       "故障推演 · " + esc(x.q),
       paragraphs(x.test + "^" + x.fix) +
         jump(id, "回到原理 · " + entry(id).title),
     );
   })
   .join("")}
 ${fold("实战推演 · " + esc(l.fieldwork.title), paragraphs(l.fieldwork.action + "^" + l.fieldwork.why) + jump(l.fieldwork.id, "相关原理 · " + entry(l.fieldwork.id).title))}
 ${n === 20 ? liveGuide() : ""}
 ${n === 15 ? adapters() : ""}${n > 1 ? fold("查看本步的完整工程", paragraphs("在网站根目录执行下方命令，生成独立的对照工程。目录已经存在时不会覆盖。可以从 IDEA 打开该目录的 pom.xml，对比自己的仓库。") + code("node workshop.mjs " + n, "PowerShell") + output("work/step-" + n + "/")) : ""}`,
    pager(workshop, "步"),
  );
}
const categories = [
  "Java",
  "MySQL",
  "Redis",
  "Spring",
  "JVM",
  "并发",
  "操作系统",
  "计算机网络",
  "AI 应用",
  "Agent",
  "项目",
];
const indices = [
  10, 0, 10, 0, 0, 3, 1, 1, 1, 7, 3, 7, 5, 2, 7, 8, 6, 8, 8, 8, 8, 8, 8, 8, 8,
  8, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 5, 5, 4, 1, 10, 2, 7, 10, 10, 10, 10, 10,
];
const questions = mods
  .flatMap((m) => m.qa)
  .map(([q, a, f], i) => ({
    id: "q" + i,
    cat: categories[indices[i]],
    q,
    a,
    f,
  }));
const supplement = [
  [
    0,
    "为什么不能用 == 比较字符串内容？",
    "引用类型的 == 比较对象身份，String.equals 逐个比较内容。常量复用会掩盖问题，换成独立创建的等值对象就能复现。",
    "若两端都可能为 null，如何处理？",
  ],
  [
    0,
    "泛型的 extends 与 super 如何选择？",
    "只需要看作 T 读出元素时用 extends T。希望写入 T 时可用 super T，读取通常只能保证 Object。编译器必须对每一种合法的实际类型保证安全。",
    "List<Integer> 能当成 List<Number> 使用吗？",
  ],
  [
    1,
    "普通查询和条件更新看到的数据有什么区别？",
    "InnoDB 在可重复读下的普通一致性读能复用快照。UPDATE 需要锁定可修改的当前记录，并按条件判断是否仍可变更。可以把旧版本放进 WHERE，用影响行数判断并发冲突。",
    "事务回滚时同一事务写的历史记录会怎样？",
  ],
  [
    2,
    "缓存穿透、击穿和雪崩怎样区分？",
    "穿透是反复查不存在的值，考虑短期空值或存在性过滤。击穿集中在一个热点失效，可合并回源。雪崩波及大量键或整个服务，需要错开过期、限流和降级。",
    "缓存空值会让刚新增的数据多久不可见？",
  ],
  [
    2,
    "为什么更新数据库后还要让缓存失效？",
    "写库成功不改变已缓存的旧副本。提交后删缓存能缩短旧值窗口，但并发读仍可能把旧值写回。用过期时间限制窗口，需要更强保证时再引入版本比较或绕过缓存。",
    "删除失败后如何补偿？",
  ],
  [
    3,
    "Spring Bean 为什么常用构造器注入？",
    "把必须依赖显式列成参数，容器在构造时解析候选，单元测试也能直接传替身。两个实现都匹配时需通过限定符或默认候选明确选择。",
    "循环构造依赖暴露了什么设计问题？",
  ],
  [
    3,
    "请求体校验失败会运行控制器方法吗？",
    "典型的 @Valid @RequestBody 先反序列化再校验，未声明紧随的 BindingResult 时，校验异常会在方法执行前交给异常处理链，默认通常是 400。",
    "参数有效是否就代表有权操作？",
  ],
  [
    4,
    "栈帧和堆中的对象是什么关系？",
    "每次方法调用对应线程栈上的帧，局部变量可保存对象引用。多个帧可以引用同一个堆对象，方法返回后，仍被其他根引用的对象不会因此失效。",
    "递归过深和长期保留大量对象，错误表现分别是什么？",
  ],
  [
    4,
    "为什么有循环引用的对象也可能被回收？",
    "追踪式收集器从活动线程栈、已加载类的静态引用等根出发找可达对象。仅在环内彼此引用而没有通向它们的根路径时，环内成员都可回收。",
    "缓存为什么会让无用对象继续可达？",
  ],
  [
    5,
    "锁与原子类的边界如何选？",
    "单计数可用原子增量。库存和流水必须一起变化时，两个独立的原子操作之间仍可能被观察到，应把整个不变量放在同一临界区或数据库事务内。",
    "多个 JVM 之间共享同一把 Java 锁吗？",
  ],
  [
    6,
    "进程和线程隔离了什么？",
    "进程提供独立的虚拟地址空间。线程拥有自己的栈与执行现场，共享进程内堆和文件描述符。共享使通信便宜，同时带来并发访问问题。",
    "线程切换需要保存哪些执行现场？",
  ],
  [
    6,
    "虚拟内存为什么需要页表？",
    "CPU 产生虚拟地址，页表给出到物理页的映射和权限。进程可以用相同虚拟地址指向不同物理页。TLB 缓存近期映射，缺页时由内核处理。",
    "缺页一定需要读磁盘吗？",
  ],
  [
    6,
    "怎样判断服务是 CPU 忙还是线程在等待？",
    "先比进程 CPU、吞吐量和延迟，再连续采集线程栈。持续执行计算的热线程与大量阻塞在套接字、锁或连接池的线程需要不同处理。",
    "为什么盲目扩大线程池可能加剧等待？",
  ],
  [
    7,
    "TCP 为什么仍需要应用层划分消息？",
    "TCP 提供有序字节流，单次读可能只拿到部分数据或多个消息。接收方需按长度、分隔符或协议帧累积解析，保留未完成部分。",
    "读到半个 UTF-8 字符时怎么办？",
  ],
  [
    8,
    "怎样定位 RAG 答错的原因？",
    "先看正确证据是否入库，再核对检索候选与过滤结果，最后检查传给模型的上下文是否完整、答案是否逐句有依据。分开记录召回和生成错误才知道该改哪里。",
    "如果命中正确文档却引用了错误段落呢？",
  ],
  [
    9,
    "调用工具为什么需要业务端再校验？",
    "模型提出参数，并不持有请求者的可信身份。业务端从会话取用户，校验操作和参数白名单，将资源归属写进查询条件，执行后只返回最少字段。",
    "工具重复提出相同写请求时如何避免重复执行？",
  ],
  [
    10,
    "如何证明关闭工单没有重复写历史？",
    "先明确只能从允许的状态迁移一次。用事务把条件更新和历史插入绑定，两个并发请求访问同一编号，检查一次成功、一次冲突和一条历史。再模拟历史失败验证状态回滚。",
    "如果换成多实例部署，哪部分仍然成立？",
  ],
];
supplement.forEach(([i, q, a, f], j) =>
  questions.push({ id: "extra" + j, cat: categories[i], q, a, f }),
);
for (const l of lessons)
  if (l.review) {
    const x = l.review;
    questions.push({
      ...x,
      id: "case_" + l.id,
      lesson: l.id,
      cat: categories[x.cat],
    });
  }
function interview() {
  const cats = [...categories, "已收藏", "模拟面试", "求职资料"];
  const pool = questions.filter((x) =>
    section === "已收藏" ? v["fav_" + x.id] : x.cat === section,
  );
  const x = questions[draw];
  const qa = (x) =>
    `<h3>参考回答</h3><p>${esc(x.a)}</p><h3>面试官追问</h3><p>${esc(x.f)}</p>${x.lesson ? fold("继续追问 · 如何在项目里证明？", paragraphs(x.follow + "^" + x.test) + jump(x.lesson, "对应课程 · " + entry(x.lesson).title) + jump(x.project, "实战 · " + entry(x.project).title)) : ""}${mark(x.id)}`;
  return `<main class="interviews"><aside>${shelfTitle("面试准备")}${cats.map((s) => tab("category:" + s, s, section === s)).join("")}</aside><section class="paper">${chapterTitle(section, 3)}${section === "求职资料" ? career().replace(/<button data-act="career:0".*?<\/button>/, "") : section === "模拟面试" ? `<div class="question">${fox(showing ? 4 : 2)}${dots(x.cat)}<h2>${esc(x.q)}</h2>${field("oral_" + x.id, "可以口述，也可以在这里整理思路", 4)}${showing ? qa(x) : btn("reveal", "查看追问与参考回答", "primary")}${btn("draw", "随机换一题", "quiet")}</div>${fold("专项模拟与历次记录", mock())}` : `<p>先尝试用自己的话回答，再展开问题查看思路与追问。</p>${pool.map((x) => fold(esc(x.q), qa(x))).join("") || `<div class="empty">${fox(7)}<p>展开分类中的问题即可收藏。</p></div>`}`}</section></main>`;
}

function results() {
  return (
    Object.entries(catalog)
      .map(([k, arr], i) => {
        const items = arr.filter((l) =>
          [l.title, l.no, l.theory, l.detail, l.intro, l.concept, l.goal]
            .join(" ")
            .toLowerCase()
            .includes(q.trim().toLowerCase()),
        );
        return items.length
          ? `<h3>${pages[i + 1][1]}</h3>${items.map((l) => jump(l.id, (l.no ? l.no + "　" : "") + l.title, "recent")).join("")}`
          : "";
      })
      .join("") ||
    `<div class="empty">${fox(7)}<p>没有找到匹配的内容。</p></div>`
  );
}
function notebook() {
  const groups = Object.entries(catalog)
    .map(([k, arr], i) =>
      fold(
        pages[i + 1][1],
        arr
          .filter(
            (l) =>
              v["fav_" + l.id] ||
              v["note" + l.id] ||
              v["try_" + l.id] ||
              v["draft" + l.id],
          )
          .map(
            (l) =>
              jump(
                l.id,
                l.title,
                "recent",
                v["fav_" + l.id] ? "save" : "note",
              ) +
              `<p>${esc(v["note" + l.id] || v["try_" + l.id] || v["draft" + l.id])}</p>`,
          )
          .join("") ||
          `<div class="empty">${fox(7)}<p>这里会保存收藏、笔记和练习草稿。</p></div>`,
        i === 0,
      ),
    )
    .join("");
  return `<h2>${relic(5)}笔记与收藏</h2>${groups}`;
}
const heads = () => $$("article>h2");
// Several headings can share the same scroll offset near the end of a lesson.
let requestedHeading = null;
function position() {
  clearTimeout(scrollTimer);
  if (!cur) return;
  const headings = heads();
  const headerHeight = $("header").offsetHeight;
  const atEnd =
    scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  let i = headings.findLastIndex(
    (e) => e.getBoundingClientRect().top <= headerHeight + 56,
  );
  if (atEnd && scrollY > 0) {
    const target = headings.indexOf(requestedHeading);
    i =
      target >= 0 &&
      headings[target].getBoundingClientRect().top >= headerHeight
        ? target
        : headings.length - 1;
  } else if (!atEnd) requestedHeading = null;
  $$(".toc .anchor").forEach((b, j) => {
    const active = j === i + 1;
    b.classList.toggle("at", active);
    if (active) b.setAttribute("aria-current", "location");
    else b.removeAttribute("aria-current");
  });
  v["at_" + cur.id] = headings[i]?.textContent || "开篇";
  v["y_" + cur.id] = Math.round(scrollY);
  save();
}
addEventListener("pagehide", position);
addEventListener(
  "scroll",
  () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(position, 130);
  },
  { passive: true },
);
function render(restore = false) {
  const y = restore ? Number(v["y_" + cur?.id]) || 0 : scrollY;
  const open = $$("main details").map((d, i) => (d.open ? i : -1));
  const side = $(".shelf")?.scrollTop || 0;
  clearInterval(interval);
  interval = null;
  const title =
    page === "map" ? "学习地图" : pages.find(([p]) => p === page)[1];
  document.title = (cur?.title || title) + " · 从接口到智能体";
  $("#app").innerHTML =
    header() +
    {
      home,
      map: () => mapPage({ btn, I, study }),
      courses: lesson,
      algorithms: algo,
      project: lab,
      interview,
    }[page]();
  if (!restore)
    $$("main details").forEach((d, i) => {
      if (open.includes(i)) d.open = true;
    });
  else if (cur)
    $$("article details").forEach((d, i) => {
      if (v["open_" + cur.id + "_" + i]) d.open = true;
    });
  if (cur)
    $$("article details").forEach((d, i) => {
      const k = "open_" + cur.id + "_" + i;
      d.addEventListener("toggle", () => {
        if (d.isConnected) {
          v[k] = d.open;
          save();
        }
      });
    });
  $(".shelf .chosen")?.setAttribute("aria-current", "page");
  const s = $(".shelf"),
    active = $(".shelf .chosen");
  if (s)
    s.scrollTop =
      restore && active
        ? Math.max(0, active.offsetTop - s.clientHeight * 0.45)
        : side;
  study.init(page === "courses" ? cur : null);
  if (page === "algorithms") study.initAlgorithm(cur);
  if (page === "map")
    mountMap({ current, lessons, chapters, stages, study, btn, esc, I });
  simulate();
  requestedHeading =
    cur && y > 0
      ? heads().find((h) => h.textContent === v["at_" + cur.id])
      : null;
  window.scrollTo(0, y);
  // The font, examples or viewport can change height between visits. Keep
  // the exact pixel if it still lands in the saved section.
  if (restore && requestedHeading) {
    const cutoff = $("header").offsetHeight + 56;
    const visible = heads().findLast(
      (h) => h.getBoundingClientRect().top <= cutoff,
    );
    const bottom =
      scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    if (
      visible !== requestedHeading &&
      !(
        bottom &&
        requestedHeading.getBoundingClientRect().top >= cutoff &&
        requestedHeading.getBoundingClientRect().top < innerHeight
      )
    )
      requestedHeading.scrollIntoView();
  }
  if (cur) position();
}
function route() {
  const [k, id] = location.hash.slice(1).split("/");
  page = k === "map" ? k : pages.some((p) => p[0] === k) ? k : "home";
  cur = catalog[page]?.find((l) => l.id === id) || current(page);
  if (dlg.open) dlg.close();
  if (cur) {
    v["current_" + page] = cur.id;
    if (page === "courses")
      v.recent = [cur.id, ...recent().filter((x) => x !== cur.id)]
        .slice(0, 5)
        .join(",");
    if (page === "project") {
      flow = Number(cur.flow) || 0;
      step = 0;
      demo = components[workshop.indexOf(cur) + 1] || 0;
      phase = 0;
    }
    if (page === "algorithms" && !cur.no) filter = "topics";
    history.replaceState(null, "", "#" + page + "/" + cur.id);
  }
  render(true);
}
function nav(k, id) {
  position();
  history.pushState(null, "", "#" + k + (id ? "/" + id : ""));
  route();
}
addEventListener("popstate", () => {
  position();
  route();
});
addEventListener("hashchange", () => {
  if (page === "map" && location.hash.startsWith("#map/") && $(".viewport"))
    return;
  if (location.hash !== "#" + page + (cur ? "/" + cur.id : "")) route();
});

document.addEventListener("keydown", (e) => {
  if (
    dlg.open ||
    e.defaultPrevented ||
    e.isComposing ||
    e.altKey ||
    e.shiftKey ||
    !(e.ctrlKey || e.metaKey) ||
    e.key.toLowerCase() !== "k" ||
    e.target.closest("input, textarea, select, [contenteditable], .CodeMirror")
  )
    return;
  e.preventDefault();
  $(".find").click();
});
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-act]");
  if (!b) return;
  let [a, t] = b.dataset.act.split(":"),
    i = +t;
  if (a === "close") return dlg.close();
  if (a === "go") return nav(scope(t), t);
  if (a === "page") return nav(t);
  if (a === "catalog") {
    modal("<h2>目录</h2>" + $(".shelf").innerHTML);
    $("dialog .chosen")?.scrollIntoView({ block: "nearest" });
    return;
  }
  if (a === "notebook") return modal(notebook());
  if (a === "note")
    return modal(
      "<h2>" +
        esc(cur.title) +
        "</h2>" +
        field("note" + cur.id, "写下你的理解…", 9) +
        '<small id="saveState">自动保存在本机</small>',
    );
  if (a === "fav") {
    v["fav_" + t] = !v["fav_" + t];
    save();
    if (page === "interview" && section === "已收藏") return render();
    b.outerHTML = mark(t);
    if (page === "algorithms")
      $(".shelf").innerHTML = shelfTitle("算法专区") + algoTree();
    return;
  }
  if (a === "sections")
    return modal(
      "<h2>本页内容</h2>" +
        $(".toc details").innerHTML.replace(/<summary.*?<\/summary>/, ""),
    );
  if (a === "heading") {
    if (dlg.open) dlg.close();
    requestedHeading = heads()[i] || null;
    if (i === -1) window.scrollTo(0, 0);
    else requestedHeading?.scrollIntoView();
    position();
    return;
  }
  if (a === "skip") {
    const title = $("main h1");
    title.tabIndex = -1;
    title.focus();
    title.scrollIntoView();
    return;
  }
  if (a === "frame") {
    v["frame_" + cur.id] = i;
    save();
    $(".figure").outerHTML = diagram(cur, i);
    return;
  }
  if (a === "filter") {
    filter = t;
    if (dlg.open)
      dlg.innerHTML = icon("close", "关闭", "close", "close") + algoTree();
    $(".shelf").innerHTML = shelfTitle("算法专区") + algoTree();
    return;
  }
  if (a === "wrong") {
    v["retry" + cur.id] = !isWrong(cur);
    if (isWrong(cur) && status(cur.id) === 3) v["s" + cur.id] = 1;
    save();
    return render();
  }
  if (a === "solved") {
    v["s" + cur.id] = status(cur.id) === 3 ? 0 : 3;
    if (status(cur.id) === 3) v["retry" + cur.id] = false;
    save();
    return render();
  }
  if (a === "category") {
    section = t;
    careerTab = 1;
    return render(true);
  }
  if (a === "draw") {
    draw =
      (draw + 1 + Math.floor(Math.random() * (questions.length - 1))) %
      questions.length;
    showing = false;
    return render();
  }
  if (a === "reveal") {
    showing = true;
    return render();
  }
  if (a === "theme") {
    root.dataset.theme = root.dataset.theme === "night" ? "day" : "night";
    localStorage.setItem(themeKey, root.dataset.theme);
    b.outerHTML = themeButton();
    $('.actions [data-act="theme"]').focus({ preventScroll: true });
    return;
  }
  if (a == "retest") {
    for (let part of ["answer", "proof", "level"])
      delete v["exam" + exam + part];
    save();
    return render();
  }
  if (a == "settings") return modal(settings());
  if (a == "search") {
    q = "";
    return modal(
      '<h2>搜索教材、算法与项目</h2><input id="search" type="search" aria-label="搜索教材、算法与项目" autocomplete="off" autofocus placeholder="标题、编号或关键词"><div id="results">' +
        results() +
        "</div>",
    );
  }
  if (a == "export") {
    position();
    try {
      let r = await fetch("/backup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(db),
      });
      if (!r.ok) throw Error();
      $("#savedPath").textContent = "已保存到 " + (await r.text());
    } catch {
      $("#savedPath").textContent = "导出失败，请检查本地服务与目录权限。";
    }
    return;
  }
  if (a == "restore" && pending) {
    try {
      localStorage.setItem(key, JSON.stringify(pending));
      db = pending;
      v = db.values;
      cur = null;
      history.replaceState(null, "", "#home");
      route();
      toast("备份已恢复");
    } catch {
      toast("空间不足，未恢复");
    }
    return;
  }
  if (a == "copy") {
    try {
      await navigator.clipboard.writeText(
        b.closest(".code").querySelector("code").textContent,
      );
      toast("已复制");
    } catch {
      toast("请选中代码手动复制");
    }
    return;
  }
  if (a == "flow") {
    flow = i;
    step = 0;
  }
  if (a == "step") step = i;
  if (a == "node") {
    let name = [
        "浏览器",
        "Java 服务",
        "MySQL",
        "Python",
        "向量库",
        "模型适配器",
      ][i],
      s = flows[flow],
      ix = s.findIndex((x, j) => x[0] == name && j > step);
    step = ix >= 0 ? ix : s.findIndex((x) => x[0] == name);
    if (step < 0) {
      step = 0;
      toast("这个组件不参与此请求，已回到入口。");
    }
  }
  if (a == "demo") {
    demo = i;
    phase = 0;
  }
  if (a == "phase") phase = (phase + 1) % (demos[demo].length - 1);
  if (a == "career") careerTab = i;
  if (a == "type") exam = exams.findIndex((x) => x[0] == i);
  if (a == "exam") exam = i;
  if (a == "random") exam = 6 + Math.floor(Math.random() * 3);
  if (["node", "step", "flow"].includes(a)) {
    $("#flow").innerHTML = project();
    return;
  }
  if (a === "phase") {
    const d = demos[demo];
    $("#component").textContent = d[phase + 1];
    b.textContent = phase === d.length - 2 ? "重置" : "推进一步";
    return;
  }
  if (a == "timer") {
    if (interval) {
      clearInterval(interval);
      interval = null;
      b.textContent = "自选计时";
      return;
    }
    let start = Date.now();
    b.textContent = "停止计时";
    interval = setInterval(() => {
      if (!$("#clock")) {
        clearInterval(interval);
        interval = null;
        return;
      }
      $("#clock").textContent = Math.floor((Date.now() - start) / 1000) + " 秒";
    }, 500);
    return;
  }
  if (a == "attempt") {
    let k = "exam" + exam,
      level = v[k + "level"] || levels[0],
      proof = v[k + "proof"] || "";

    db.history.unshift({
      id: exam,
      level,
      proof,
      answer: v[k + "answer"] || "",
    });
    save();
    render();
    $("#advice").textContent =
      level == levels[2]
        ? advice()
        : "可以回顾对应课程，用最小输入再推演一次。";
    return;
  }
  if (a == "add") {
    db.jobs.unshift({ role: i, id: Date.now() });
    save();
  }
  if (a == "match") {
    let jd = v["job" + i + "jd"] || "";
    let related = [
      "Java|编程",
      "集合|面向对象",
      "SQL|数据库",
      "Spring|MyBatis|HTTP",
      "Redis|Linux",
      "Python|FastAPI",
      "模型|Prompt",
      "RAG|向量",
      "评测",
      "Agent|工具",
      "LangChain|LangGraph",
      "MCP|Spring AI",
      "JVM|并发",
      "索引|分布式|消息",
      "Docker|性能",
      "协作|项目",
    ].flatMap((p, j) =>
      new RegExp(p, "i").test(jd) ? [jump(relatedBook[j])] : [],
    );
    $("#match" + i).innerHTML =
      related.join(" ") || "未匹配关键词，可手动填写。";
    return;
  }
  render();
});
route();
