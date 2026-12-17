import { trace } from "./trace.js";
import { fox } from "./world.js";
import { mount, types } from "./labs.js";
import { tasks, quiz } from "./practice.js";
export function studio({
  values,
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
}) {
  const $ = (s) => document.querySelector(s),
    v = () => values();
  for (const l of lessons) if (l.quiz) quiz[l.id] = l.quiz;
  const labels = {
    text: "String 基本操作",
    list: "ArrayList 基本操作",
    hash: "HashMap 基本操作",
  };
  function record(id, k, value) {
    const x = v();
    x[k + "_" + id] = value;
    x["touched_" + id] = Date.now();
    if (k === "lab") x.lastLab = id;
    save();
    refresh();
  }
  function verify(id, ok, msg) {
    record(id, "result", msg);
    record(id, "pass", ok ? 1 : -1);
    if (!ok) {
      record(id, "miss", Date.now());
      if (v()["won_" + id]) record(id, "forgot", true);
    } else record(id, "won", true);
  }
  const learned = (l) => v()["learned_" + l.id] === true;
  function evidence(l, skill = false) {
    const id = l.id,
      g = (k) => v()[k + "_" + id],
      base = skill
        ? ["暂无实践记录", "这里记录本节的交互实验和代码实践。"]
        : ["暂无判断记录", "这里记录本节的原理判断。"];
    if (!skill) {
      if (g("pass") === -1)
        return [
          "建议复习",
          (g("forgot") ? "此前答对过。" : "") +
            g("result") +
            "　建议再看本节案例。",
        ];
      if (g("pass") === 1)
        return [
          "已理解基本概念",
          g("result") + "　一次答对只说明这次判断正确。",
        ];
      return base;
    }
    if (g("failed"))
      return ["建议复习", "变体测试未通过。先对照测试输入和实际输出。"];
    if (g("independent"))
      return [
        "能够独立应用",
        "独立模式通过本节样例，未打开本题参考。仍可用新输入检验边界。",
      ];
    if (g("retried"))
      return [
        "已完成动手实践",
        "以前看过参考，后来已从空白重新写出并通过样例。",
      ];
    if (g("assisted"))
      return ["建议复习", "曾借助提示或参考。可以合上答案，另写一次。"];
    if (g("solved")) return ["已完成动手实践", "通过了补全练习的测试。"];
    if (g("lab"))
      return ["已完成动手实践", g("lab") + "。这条记录只证明实际操作过。"];
    if (g("edited"))
      return ["已完成动手实践", "改写过示例并成功运行，尚未验证独立解题。"];
    return base;
  }
  function destination(l, skill) {
    if (!skill) return ["回看原理", "article > h2"];
    if (tasks[l.id]) return ["打开练习", "article .projectlet"];
    if (v()["lab_" + l.id]) return ["回到实验", "article #lab"];
    return ["修改代码", "article .pad"];
  }
  function badge(l, skill, tree) {
    const [level, why] = evidence(l, skill);
    const title = skill
      ? labels[l.id] || tasks[l.id]?.[0] || "动手实践"
      : quiz[l.id][0];
    const action = tree ? "状态说明" : destination(l, skill)[0];
    const detail =
      tree || level.startsWith("暂无") ? "" : `<small>${esc(why)}</small>`;
    return `<button class="level" data-st="${tree ? "explain" : "locate"}" data-id="${l.id}" data-skill="${+skill}"><span>${esc(title)}<small class="${level === "建议复习" ? "amber" : ""}">${level}</small>${detail}</span><b>${action} ›</b></button>`;
  }
  function feedback(l, tree = false) {
    return (
      (tree
        ? ""
        : `<h3>${fox(v()["independent_" + l.id] ? 6 : v()["pass_" + l.id] === 1 ? 5 : learned(l) ? 4 : 1)}本节学习反馈</h3>`) +
      badge(l, false, tree) +
      (tasks[l.id] || v()["lab_" + l.id] || v()["edited_" + l.id]
        ? badge(l, true, tree)
        : "")
    );
  }
  let active;
  function refresh() {
    if (active && $("#signals")) $("#signals").innerHTML = feedback(active);
  }
  const button = (action, label, c = "soft") =>
    `<button class="${c}" data-st="${action}">${label}</button>`;
  function question(l, review = false) {
    const [name, a, b] = quiz[l.id];
    let opts = [a, b];
    if (Math.random() < 0.5) opts.reverse();
    return `<section class="recall" data-id="${l.id}"><small>${review ? esc(l.title) : "试着预测 · 可跳过"}</small><p>${esc(l.exercise)}</p><div class="choices">${opts.map((x) => button(x === a ? "yes" : "no", esc(x))).join("")}</div><div class="reason" aria-live="polite"></div></section>`;
  }
  function ranked() {
    let z = v();
    return lessons
      .map((l) => {
        let g = (k) => z[k + "_" + l.id],
          why =
            g("pass") === -1
              ? g("forgot")
                ? "曾经答对，后来又出错"
                : "上次预测不同"
              : g("failed")
                ? "变体有待验证"
                : g("assisted") && !g("retried")
                  ? "用过提示"
                  : g("fav")
                    ? "收藏过"
                    : g("touched") && Date.now() - g("touched") > 14 * 864e5
                      ? "隔了一段时间"
                      : learned(l)
                        ? "已标记学习的内容"
                        : g("touched")
                          ? "最近学过"
                          : "";
        return {
          l,
          why,
          priority:
            g("pass") === -1
              ? 6
              : g("failed") || (g("assisted") && !g("retried"))
                ? 5
                : g("fav")
                  ? 4
                  : why === "隔了一段时间"
                    ? 3
                    : learned(l)
                      ? 2
                      : 1,
          last: g("reviewed") || 0,
        };
      })
      .filter((x) => x.why)
      .sort((a, b) => b.priority - a.priority || a.last - b.last)
      .slice(0, 3);
  }

  function knowledgeTree(targetId) {
    const byId = new Map(lessons.map((l) => [l.id, l]));
    const target =
      byId.get(targetId) || byId.get(v().current_courses) || lessons[0];
    const branch = (title, body, open, kind, extra = "") =>
      `<details class="${kind}" ${open ? "open" : ""}><summary>${I("right", 15)}<span>${title}</span>${extra}</summary><div class="twigs">${body}</div></details>`;
    const lessonNode = (id) => {
      const l = byId.get(id);
      const badges = [
        l.depth,
        l === target ? "当前" : "",
        learned(l) ? "已学习" : "",
      ]
        .filter(Boolean)
        .join(" · ");
      return branch(
        esc(l.title),
        `<div class="treeLeaf">${btn("go:" + id, "进入课程" + I("arrow", 15), "link")}${feedback(l, true)}</div>`,
        l === target,
        "treeLesson",
        badges ? `<small>${badges}</small>` : "",
      );
    };
    const roots = [...stages, "Java 语法复习"]
      .map((title, index) => {
        const stage = index === stages.length ? 0 : index + 1;
        const groups = chapters
          .filter((c) => c.stage === stage)
          .map((c) =>
            branch(
              esc(c.title),
              c.ids.map(lessonNode).join(""),
              c.ids.includes(target.id),
              "treeChapter",
            ),
          )
          .join("");
        return branch(
          esc(title),
          groups,
          (target.stage || 0) === stage,
          "treeStage",
          `<b>${stage ? "0" + stage : "选读"}</b>`,
        );
      })
      .join("");
    modal(
      `<h2>知识树</h2><p class="treeHint">展开方向、章节和课程查看学习记录。只有在正文中勾选「已学习」才会标记该课。</p><div class="studyTree">${roots}</div>`,
    );
    const selected = $(".treeLesson[open] > summary");
    if (
      selected &&
      selected.getBoundingClientRect().bottom >
        $("dialog").getBoundingClientRect().bottom - 90
    )
      selected.scrollIntoView({ block: "center" });
  }
  function home() {
    return `<div class="reflect"><div class="choices">${button("review", "随手复习", "soft")}${button("tree", "知识树", "quiet")}</div></div>`;
  }
  function digest() {
    let r = ranked(),
      l = lessons.find((l) => l.id === v().lastLab);
    const good = lessons
      .filter((l) => v()["pass_" + l.id] === 1 || v()["independent_" + l.id])
      .sort((a, b) => v()["touched_" + b.id] - v()["touched_" + a.id])[0];
    return `<div class="digest">${r[0]?.priority >= 3 ? `<small>可以再看　${quiz[r[0].l.id][0]}</small>` : ""}${good ? `<small>最近验证　${v()["independent_" + good.id] ? labels[good.id] || tasks[good.id][0] : quiz[good.id][0]}</small>` : ""}${l ? btn("go:" + l.id, "最近实验　" + l.title, "link") : ""}</div>`;
  }
  const changes = {
    text: '把 new String("java") 改成 key，两个比较结果分别会怎样？',
    list: '把 add(1,"B") 的下标改成 0，观察 set 返回的是哪个旧值。',
    hash: "只把 merge 中的键从 A 改成 B，再看原键的值与集合大小。",
    builder: "把快照的创建挪到追加感叹号之后。",
    numbers: "将 07 改成 7x，找到异常发生的行。",
    time: "把 17:30 改成 15:30，看看上海日期和经过的秒数分别怎么变。",
    exception: "把 7x 改成 7，留意 finally 的输出。",
    generic: "把整数列表的首项改成 5，再试着让 source 接收小数。",
    queue: "只把 pollFirst 改成 pollLast，看看哪一端先出队。",
    interfaces: "把九折改成八折，比较两个购物车的金额。",
    rel: "给 loan 加一条已经归还的记录，看它是否出现在结果中。",
    join: "把在售条件从 ON 移到 WHERE，看看哪位作者消失。",
    tx: "把 ROLLBACK 换成 COMMIT，对比余额。",
    index:
      "只保留 owner 条件，比较结果行。此处 EXPLAIN 返回 SQLite 虚拟机指令。",
    isolation: "把第二次更新的版本条件设为 2，观察它是否覆盖前一次更新。",
    network: "移除 URL 的 :8443，观察没有显式端口时 getPort 的结果。",
    http: "改变资源编号，对照方法和路径。",
    spring: "更换测试实现返回的名称，观察注入后的输出。",
    py: "传入整数，看看类型提示能否代替校验。",
    dict: "把第二个 A 改为 B，对照两个分组。",
    io: "把 next(it) 换成 list(it)，观察剩余数据。",
    async: "交换 A 与 B 的等待时间，看看 gather 的返回顺序。",
    token: "把资料长度加到 100，检查剩余预算的符号。",
    model: "把模拟响应的来源 X 改成 A，核对答案与原文。",
    vector: "把查询 q 改成 (0,1)，观察排名。",
    rag: "删掉 A 的证据，查看程序会不会误用 B。",
    eval: "让第三个候选列表包含 C，重新统计命中数。",
    tool: "把 id 改成负数，比较参数校验结果。",
    policy: "把第二个调用的预算改成 2，看看流程在哪里停止。",
    state: "给 s1 增加第二个候选编号，让指代不再唯一。",
    guard: "比较带 tool 字段和不带该字段的返回值。",
    protocol: "换一个未登记的图书编号。",
    thread: "把 shared 赋给 local 时调用 clone()，再检查共享数组。",
    atomic: "再加入一个执行同样任务的线程，记得等待它结束。",
    pool: "把最大线程数调到 2，看看第三个任务是否还被拒绝。",
    gc: "移除清空列表的语句，检查最后的引用。",
    consistency: "把最后一次请求的内容也改为 A。",
    events: "再加入两次 e9，检查打印次数。",
    deploy: "换一个容器内的数据库服务名，观察默认值是否变化。",
    latency: "把最慢响应从 100 改成 200，比较均值和 P95。",
    syntax: "把数组换成空数组。",
    objects: "让 b 直接引用 a，再借出 a。",
  };
  function editor(l, task = false) {
    let lang = task ? tasks[l.id][2] : { MySQL: "SQL" }[l.lang] || l.lang;
    if (!["SQL", "Java", "Python"].includes(lang))
      return code(l.code, l.lang, true);
    return `${!task && changes[l.id] ? `<p class="change">${fox(2)}<b>运行后试试</b>　${esc(changes[l.id])}</p>` : ""}<section class="pad" data-lang="${lang}" data-task="${+task}"><div class="padtop"><b>${lang === "SQL" ? "SQLite · 内存库" : lang === "Java" ? "Java 17 · main 方法体" : "Python 3.12"}</b><div class="flex"><small>本机自动保存</small>${button("copyCode", "复制", "quiet")}</div></div>${lang === "SQL" ? "<small>每次新建 students(id,name) 和 scores(sid,course,points)。结果每条查询至多显示 101 行。这里不推断 MySQL 的执行计划。</small>" : ""}<div class="edit"></div><div class="choices">${button("run", task ? "运行测试" : "运行", "primary")}${button("reset", "恢复初始代码", "quiet")}${task ? button("ind", "独立尝试", "quiet") + button("hint", "参考实现", "quiet") : button("original", "查看原例", "quiet")}</div><div class="console" aria-live="polite">代码在 Docker Desktop 的临时容器内运行。${lang === "Java" ? "已导入 util、time、net 和并发工具包。" : ""}</div><div class="reference"></div></section>`;
  }
  function challenge(l) {
    const t = tasks[l.id];
    if (!t) return "";
    return `<details class="projectlet"><summary>${labels[l.id] ? "代码变体" : "章节实践"} · ${t[0]}　＋</summary><p>${t[1]}</p>${t[3] || t[5] ? `<small>测试环境已提供以下变量和调用。编辑区内容会插入省略处。</small>` + code(t[3] + "…" + t[5], t[2]) : ""}${editor(l, true)}</details>`;
  }
  const acmCode = `import java.util.*;
class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNextInt()) {
            int n = in.nextInt();
            Set<Integer> seen = new HashSet<>();
            for (int i = 0; i < n; i++) seen.add(in.nextInt());
            System.out.println(seen.size());
        }
    }
}`;
  function algorithm(l) {
    const acm = !l.no;
    return `<section class="pad" data-lang="${acm ? "ACM" : "Solution"}" data-task="0">
      <div class="padtop"><b>${acm ? "ACM · 标准输入输出" : "Java 17 · Solution.java"}</b>${button("copyCode", "复制", "quiet")}</div>
      <small>${acm ? "每组先读 n，再读 n 个整数，输出不同整数的个数。读到文件结束。初始两组应输出 2 和 1。" : "保留 Solution 类与辅助类型，在 main 前实现方法。运行时由本地服务替换 main，检查公开样例和额外边界。只在浏览器保存草稿。"}</small>
      <div class="edit"></div>
      ${acm ? '<label>标准输入<textarea class="stdin" rows="3" maxlength="8000"></textarea></label>' : ""}
      <div class="choices">${button("run", acm ? "运行" : "运行测试", "primary")}${button("reset", "恢复初始代码", "quiet")}</div>
      <div class="console" aria-live="polite">在本机 Docker 隔离运行。${acm ? "可替换完整程序与输入。" : "本地测试不等同于力扣判题，不自动标记掌握。"}</div></section>`;
  }
  function initAlgorithm(l) {
    const box = document.querySelector(".pad");
    if (box)
      attach(box, { id: l.id, no: l.no, code: l.no ? l.starter : acmCode });
  }
  function attach(box, l) {
    const task = +box.dataset.task,
      lang = box.dataset.lang,
      id = l.id,
      t = tasks[id],
      x = v();
    const algo = lang === "Solution" || lang === "ACM";
    const stdin = box.querySelector(".stdin");
    if (stdin) {
      stdin.value = x.acmInput ?? "3 7 7 9\n2 4 4";
      stdin.addEventListener("input", () => {
        x.acmInput = stdin.value;
        save();
      });
    }
    let independent = task && x["mode_" + id],
      cm;
    const key = () =>
      (task ? (independent ? "solo_" : "fill_") : "sample_") + id;
    const seed = () => (task ? (independent ? "" : t[4]) : l.code);
    cm = CodeMirror(box.querySelector(".edit"), {
      value: String(x[key()] ?? seed()),
      mode: {
        Solution: "text/x-java",
        ACM: "text/x-java",
        Java: "text/x-java",
        Python: "python",
        SQL: "text/x-sql",
      }[lang],
      lineNumbers: true,
      matchBrackets: true,
      autoCloseBrackets: true,
      indentUnit: 4,
      extraKeys: { Tab: (ed) => ed.replaceSelection("    ") },
      viewportMargin: 20,
    });
    cm.on("change", () => {
      x[key()] = cm.getValue();
      save();
    });

    if (!task) trace(cm, box, l, esc);
    let cursor, failure;
    function clearFailure() {
      if (failure) cm.removeLineClass(failure, "background", "failedLine");
      failure = null;
    }
    cm.on("change", clearFailure);
    cm.on("cursorActivity", () => {
      if (cursor) cm.removeLineClass(cursor, "background", "cursorLine");
      cursor = cm.addLineClass(cm.getCursor().line, "background", "cursorLine");
    });
    const parent = box.closest("details");
    if (parent) parent.addEventListener("toggle", () => cm.refresh());
    const out = box.querySelector(".console"),
      reference = box.querySelector(".reference");
    const mode = () => {
      if (task)
        box.querySelector("[data-st=ind]").textContent = independent
          ? "回到补全"
          : "独立尝试";
    };
    mode();
    box.onclick = async (ev) => {
      const b = ev.target.closest("[data-st]");
      if (!b) return;
      const a = b.dataset.st;
      if (a === "copyCode") {
        try {
          await navigator.clipboard.writeText(cm.getValue());
          b.textContent = "已复制";
        } catch {
          cm.focus();
          cm.execCommand("selectAll");
          b.textContent = "请手动复制";
        }
        setTimeout(() => (b.textContent = "复制"), 1800);
        return;
      }
      if (a === "reset") {
        if (stdin) {
          stdin.value = "3 7 7 9\n2 4 4";
          x.acmInput = stdin.value;
          save();
        }
        if (independent) {
          reference.innerHTML = "";
          record(id, "helpActive", false);
        }
        cm.setValue(seed());
        out.textContent = "已恢复，其他模式的草稿仍保留。";
        return;
      }
      if (a === "original" || a === "hint") {
        if (reference.innerHTML) {
          reference.innerHTML = "";
          return;
        }
        if (task) {
          record(id, "helpActive", true);
          if (!x["independent_" + id]) record(id, "assisted", true);
        }
        reference.innerHTML = code(task ? t[6] : l.code, "参考实现", true);
        return;
      }
      if (a === "ind") {
        independent = !independent;
        reference.innerHTML = "";
        if (independent && !x["solo_" + id]) record(id, "helpActive", false);
        x["mode_" + id] = independent;
        cm.setValue(String(x[key()] ?? seed()));
        mode();
        out.textContent = independent
          ? "从空白处写一版。使用参考后，这道题的通过记录会标明使用过帮助。"
          : "补全模式";
        return;
      }
      if (a !== "run") return;
      const input = stdin?.value;
      let raw = cm.getValue(),
        solo = independent,
        source = task ? t[3] + raw + t[5] : raw;
      out.textContent = "正在隔离环境中执行…";
      clearFailure();
      b.disabled = true;
      try {
        const res = await fetch("/run", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lang,
            code: source,
            problem: l.no,
            stdin: input,
          }),
        });
        const { ok, output } = await res.json();
        if (
          !box.isConnected ||
          input !== stdin?.value ||
          raw !== cm.getValue() ||
          independent !== solo
        ) {
          out.textContent = "代码已更改，请重新运行。";
          return;
        }
        out.innerHTML = logOutput(output);
        if (!ok) {
          const match = output.match(/编辑区第 (\d+) 行|line (\d+)/);
          if (match) {
            const n =
              Number(match[1] || match[2]) -
              (task ? t[3].split("\n").length : 1);
            if (n >= 0 && n < cm.lineCount())
              failure = cm.addLineClass(n, "background", "failedLine");
          }
          out.insertAdjacentHTML("afterbegin", fox(3));
          if (task && !/Docker|运行服务|上一段代码/.test(output))
            record(id, "failed", true);
          const guide = /cannot find symbol/.test(output)
            ? "检查变量名和声明位置。"
            : /incompatible types/.test(output)
              ? "检查赋值两边的类型是否兼容。"
              : /IndexOutOfBounds/.test(output)
                ? "检查下标和 size 的关系。"
                : /IndentationError/.test(output)
                  ? "同一级语句应保持一致缩进。"
                  : /NameError/.test(output)
                    ? "检查变量是否已经定义。"
                    : /no such/.test(output)
                      ? "检查表名与字段名。"
                      : "";
          out.prepend(
            "未运行成功。" + guide + (task ? "行号包含上方测试环境。" : ""),
          );
          return;
        }
        if (algo) return;
        if (!task) {
          if (
            raw.replace(/\s/g, "") !== l.code.replace(/\s/g, "") &&
            raw.trim() &&
            output !== "执行结束，没有输出。"
          )
            record(id, "edited", true);
          if (["Java", "Python"].includes(lang) && raw !== l.code)
            out.prepend(
              output === l.out
                ? "与原例输出相同。"
                : "输出有变化，可以展开示例解读做对照。",
            );
          return;
        }
        let pass = output.trim() === t[7].trim();
        record(id, "failed", !pass);
        if (pass) {
          record(id, "solved", true);
          out.insertAdjacentHTML("afterbegin", fox(solo ? 6 : 5));
          if (solo && !x["assisted_" + id]) record(id, "independent", true);
          else if (solo && !x["helpActive_" + id]) record(id, "retried", true);
          out.prepend(
            "给定样例通过。" +
              (x["assisted_" + id]
                ? "使用过参考，建议换一组数据再试。"
                : solo
                  ? "本次为独立模式。"
                  : "可以保留这份代码，另开独立尝试。"),
          );
        } else
          out.insertAdjacentHTML(
            "beforeend",
            "预期输出" + logOutput(t[7]) + "请比较第一处不同。" + esc(t[1]),
          );
      } catch {
        out.textContent = "无法连接本地运行服务，请检查网站是否已启动。";
      } finally {
        b.disabled = false;
      }
    };
  }
  const logOutput = (s) => `<pre class="output">${esc(s)}</pre>`;
  function init(l) {
    active = l;
    if (!l) return;
    document.querySelectorAll(".pad").forEach((el) => attach(el, l));
    const visit = () => {
      v().lastLab = l.id;
      record(l.id, "visit", true);
    };
    mount(
      $("#lab"),
      l.id,
      (ok, m) => verify(l.id, ok, m),
      (m) => record(l.id, "lab", m),
      visit,
    );
    $(".experiment")?.addEventListener("input", visit);
  }
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("[data-st]");
    if (!b) return;
    const a = b.dataset.st;
    if (a === "yes" || a === "no") {
      const box = b.closest(".recall"),
        id = box.dataset.id,
        l = lessons.find((x) => x.id === id),
        ok = a === "yes";
      verify(
        id,
        ok,
        `${ok ? "判断正确" : "上次选择「" + b.textContent + "」"}。${l.solution}`,
      );
      if (box.closest("dialog")) {
        record(id, "reviewed", Date.now());
        const block = $(".digest");
        if (block) block.outerHTML = digest();
        $(".indexPane")?.dispatchEvent(new Event("evidencechange"));
      }
      box.querySelector(".reason").innerHTML =
        fox(ok ? 6 : 3) +
        (ok ? "判断正确。" : "再想想「" + esc(quiz[id][0]) + "」。") +
        esc(l.solution);
      box.querySelectorAll("button").forEach((el) => (el.disabled = true));
    }
    if (a === "tree")
      knowledgeTree(
        b.dataset.id || $(".landTree [aria-pressed=true]")?.dataset.node,
      );
    if (a === "explain") {
      const l = lessons.find((l) => l.id === b.dataset.id),
        [level, why] = evidence(l, +b.dataset.skill);
      modal(
        `<h2>${level}</h2><p>${esc(why)}</p><button class="link" data-st="locate" data-id="${l.id}" data-skill="${b.dataset.skill}">${destination(l, +b.dataset.skill)[0]} · ${esc(l.title)}</button><button class="quiet backTree" data-st="tree" data-id="${l.id}">返回知识树</button>`,
      );
    }
    if (a === "locate") {
      const l = lessons.find((x) => x.id === b.dataset.id);
      const [, selector] = destination(l, +b.dataset.skill);
      if (active !== l) nav("courses", l.id);
      const target = $(selector);
      if (target.matches("details")) target.open = true;
      const focus = target.querySelector("summary") || target;
      if (focus === target) focus.tabIndex = -1;
      focus.focus({ preventScroll: true });
      target.scrollIntoView({ block: "start" });
    }
    if (a === "review")
      modal(
        "<h2>随手复习</h2><small>先凭记忆想一想，想停时随时关闭。</small>" +
          (ranked().length
            ? ranked()
            : [
                {
                  l:
                    lessons.find((l) => l.id === v().current_courses) ||
                    lessons[0],
                  why: "从这节课开始",
                },
              ]
          )
            .map(({ l, why }, i) => {
              const isCode =
                v()["failed_" + l.id] ||
                (v()["assisted_" + l.id] && !v()["retried_" + l.id]);
              const flash = i === 1 || isCode;
              const title = quiz[l.id][0];
              const content =
                isCode && tasks[l.id]
                  ? tasks[l.id][1]
                  : i === 1
                    ? "不用术语，你会怎样向同学解释「" + title + "」？"
                    : l.exercise;
              return (
                `<p>${why}</p>` +
                (flash
                  ? `<section class="recall" data-id="${l.id}"><small>主动回忆 · ${esc(title)}</small><p>${esc(content)}</p><textarea placeholder="可以口述，或在这里临时写下思路" rows="2"></textarea><details><summary>展开要点</summary><p>${esc(l.summary)}</p><p>${esc(l.error)}</p></details></section>`
                  : question(l, true)) +
                btn("go:" + l.id, isCode ? "回到练习" : "回到原文", "link")
              );
            })
            .join(""),
      );
  });
  return {
    question,
    algorithm,
    initAlgorithm,
    evidence,
    learned,
    home,
    digest,
    editor,
    challenge,
    feedback,
    refresh,
    init,
    lab: (l) => (types[l.id] ? '<div id="lab" class="lab"></div>' : ""),
  };
}
