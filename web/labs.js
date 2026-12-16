import { relic } from "./world.js";
const e = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const F = (k, n, d = "", size = 8) =>
  `<label>${n}<input name="${k}" size="${size}" maxlength="120" value="${e(d)}"></label>`;
const S = (k, n, arr) =>
  `<label>${n}<select name="${k}">${arr.map((x) => `<option>${e(x)}</option>`).join("")}</select></label>`;
const B = (...arr) =>
  arr
    .map(
      (t, i) =>
        `<button data-op="${t}" class="${i ? "soft" : "primary"}">${t}</button>`,
    )
    .join("");
const cells = (arr, i = -1) =>
  `<div class="blocks">${arr.map((s, k) => `<code class="${k === i ? "focus" : ""}">${e(s)}</code>`).join("")}</div>`;
const chain = (arr, i) =>
  cells(
    arr.flatMap((x, j) => (j ? ["→", x] : [x])),
    i * 2,
  );
const log = (s) => `<pre class="output">${e(s)}</pre>`;
const num = (x, min, max) => {
  if (!/^\d+$/.test(x) || +x < min || +x > max)
    throw Error(`请输入 ${min} 至 ${max} 的整数`);
  return +x;
};
function strings(p) {
  const values = [" Java "];
  let a = 0,
    b = 0;
  p(
    "String · 引用与对象",
    F("raw", "字符串", " Java ") +
      S("op", "操作", [
        "b = new String(a)",
        "b = a",
        "b = a.strip()",
        "b = a + x",
        "b = a.replace(x, y)",
        "a = b",
        "a == b",
        "a.equals(b)",
      ]) +
      F("x", "x", "a", 4) +
      F("y", "y", "o", 4) +
      S("predict", "预测", [
        "直接观察",
        "同一个对象",
        "同内容不同对象",
        "内容不同",
      ]) +
      B("执行", "从输入重新开始"),
    (op, f) => {
      let msg = "";
      if (op === "从输入重新开始") {
        values.splice(0, values.length, f.raw);
        a = b = 0;
      }
      if (op === "执行") {
        let s = values[a];
        switch (f.op) {
          case "b = a":
            b = a;
            break;
          case "b = new String(a)":
            b = values.push(s) - 1;
            break;
          case "a = b":
            a = b;
            break;
          case "b = a.strip()": {
            const t = s.replace(
              /^[\u0009-\u000d\u001c-\u0020\u1680\u2000-\u2006\u2008-\u200a\u2028\u2029\u205f\u3000]+|[\u0009-\u000d\u001c-\u0020\u1680\u2000-\u2006\u2008-\u200a\u2028\u2029\u205f\u3000]+$/gu,
              "",
            );
            b = t === s ? a : values.push(t) - 1;
            break;
          }
          case "b = a + x":
            if (s.length > 1500) throw Error("请重新开始，字符串过长");
            b = values.push(s + f.x) - 1;
            break;
          case "b = a.replace(x, y)": {
            if (!f.x || f.x === f.y)
              throw Error("请使用不同的替换值，x 不能为空");
            const t = s.split(f.x).join(f.y);
            if (t.length > 1500) throw Error("结果过长，请缩短 y");
            b = t === s ? a : values.push(t) - 1;
          }
        }
        const verdict =
          a === b
            ? "同一个对象"
            : values[a] === values[b]
              ? "同内容不同对象"
              : "内容不同";
        if (f.predict !== "直接观察") {
          p.check(f.predict === verdict, `${f.op} → ${verdict}`);
          msg = f.predict === verdict ? "预测正确。" : "再看箭头的终点。";
        }
        msg += `${f.op}　${verdict}。${a === b ? "两个变量保存同一引用。" : values[a] === values[b] ? "字符相同，对象身份不同。" : "赋值只改变引用，旧对象的内容未被改写。"}`;
        if (a !== b && f.op.startsWith("b =")) p.done("构造了不同的字符串对象");
      }
      return (
        [...new Set([a, b])]
          .map(
            (i) =>
              `<div class="refline"><b>${[a === i ? "a" : "", b === i ? "b" : ""].filter(Boolean).join(" , ")}</b><span>⟶</span><code>#${i + 1}　${e(JSON.stringify(values[i]))}</code></div>`,
          )
          .join("") +
        cells([
          "a == b　" + (a === b),
          "a.equals(b)　" + (values[a] === values[b]),
        ]) +
        e(msg)
      );
    },
    "修改输入后用“从输入重新开始”初始化 a 和 b。按 Java 17 演示引用，忽略常量池与真实内存布局，仅画可达对象。",
  );
}
function arrays(p) {
  let arr = ["A", "C"],
    command = "List<String> log = new ArrayList<>(2);",
    cap = 2,
    steps = [],
    pos = 0;
  const draw = (xs, c, at) =>
    `<div class="blocks slots">${Array.from({ length: c }, (_, j) => `<code class="${j === at ? "focus" : ""}"><small>${j}</small>${e(xs[j] ?? "·")}</code>`).join("")}</div>`;
  p(
    "ArrayList · 搬移与扩容",
    F("x", "元素", "B", 4) +
      F("i", "下标", 1, 3) +
      B("插入", "追加", "删除", "修改", "读取", "查找", "上一步", "下一步"),
    (op, f) => {
      if (!op) steps = [draw(arr, cap) + "尝试在下标 1 插入 B。"];
      else if (["上一步", "下一步"].includes(op))
        pos = Math.max(
          0,
          Math.min(steps.length - 1, pos + (op === "上一步" ? -1 : 1)),
        );
      else {
        let add = ["插入", "追加"].includes(op);
        if (add && arr.length >= 30)
          throw Error("演示最多放 30 项，可删除后继续。");
        if (!f.x && ["插入", "追加", "修改", "查找"].includes(op))
          throw Error("请填写元素");
        let i =
          op === "追加"
            ? arr.length
            : op === "查找"
              ? arr.indexOf(f.x)
              : num(f.i, 0, arr.length - (add ? 0 : 1));
        steps = [];
        const val = JSON.stringify(f.x);
        command =
          "log." +
          {
            插入: "add(" + i + ", " + val + ")",
            追加: "add(" + val + ")",
            查找: "indexOf(" + val + ")",
            删除: "remove(" + i + ")",
            修改: "set(" + i + ", " + val + ")",
            读取: "get(" + i + ")",
          }[op] +
          ";";
        const snap = (msg, j) => steps.push(draw(arr, cap, j) + e(msg));
        if (add && arr.length === cap) {
          const old = cap;
          cap += Math.max(1, cap >> 1);
          const dest = [];
          for (let j = 0; j < old; j++) {
            dest.push(arr[j]);
            steps.push(
              "原数组" +
                draw(arr, old, j) +
                `复制 ${j + 1} / ${old} · 新容量 ${cap}` +
                draw(dest, cap, j),
            );
          }
        }
        let n = arr.length;
        if (add) {
          for (let j = n; j > i; j--) {
            arr[j] = arr[j - 1];
            snap(`${j - 1} → ${j}　向右搬移`, j);
          }
          arr[i] = f.x;
          snap(
            "写入 " +
              f.x +
              " · " +
              (op === "追加"
                ? "均摊 O(1)，扩容时 O(n)"
                : "移动 " + (n - i) + " 项，最坏 O(n)"),
            i,
          );
          if (steps.length > 1) p.done("插入时发生扩容或搬移");
        } else if (op === "删除") {
          for (let j = i; j < n - 1; j++) {
            arr[j] = arr[j + 1];
            snap(`${j + 1} → ${j}　向左补位`, j);
          }
          arr.pop();
          snap("释放尾端引用，容量保持不变。最坏 O(n)");
        } else if (op === "查找") {
          for (let j = 0; j < (i < 0 ? n : i + 1); j++)
            snap("比较下标 " + j, j);
          snap("indexOf = " + i + " · 最坏 O(n)", i);
        } else {
          if (op === "修改") arr[i] = f.x;
          snap("下标直接定位 · " + arr[i] + " · O(1)", i);
        }
        pos = 0;
      }
      return (
        `<code class="statement">${e(command)}</code><small>操作完成后　size ${arr.length}　capacity ${cap}　空位 ${cap - arr.length}</small><div class="motion">${steps[pos]}</div><small>过程 ${pos + 1} / ${steps.length}　${pos < steps.length - 1 ? "下一步查看搬移。继续操作基于下方最终状态" : "当前数组"}</small>` +
        (pos !== steps.length - 1 ? draw(arr, cap) : "")
      );
    },
    "按 OpenJDK 17 的显式初始容量 2、单元素增长规则演示。逐项展示批量复制，忽略超大数组边界。",
  );
}
function hash(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++)
    h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  return [h, h ^ (h >>> 16)];
}
function maps(p) {
  let n = 4,
    m = new Map(),
    tree = new Set(),
    removed = false;
  const bucket = (s, c = n) => hash(s)[1] & (c - 1);
  const groups = () => {
    const a = Array.from({ length: n }, () => []);
    for (const k of m.keys()) a[bucket(k)].push(k);
    return a;
  };
  p(
    "HashMap · 从键到桶",
    F("key", "Key", "Aa") +
      F("value", "Value", "1", 6) +
      B("put", "get", "remove", "加入冲突键", "树化示例"),
    (op, f) => {
      let k = f.key,
        msg = [],
        changes = [],
        treeDemo = op === "树化示例";
      if (treeDemo || op === "加入冲突键") {
        const demo = treeDemo ? 9 : 2;
        if (treeDemo) {
          n = 64;
          m.clear();
          tree.clear();
          removed = false;
        }
        for (let j = 0; j < demo; j++) {
          k = Array.from({ length: treeDemo ? 4 : 1 }, (_, i) =>
            j & (1 << i) ? "BB" : "Aa",
          ).join("");
          m.set(k, String(j + 1));
        }
        msg.push("Aa 与 BB 的 String 哈希都是 2112，拼成等长组合仍碰撞。");
      }
      let idx = bucket(k),
        [h, t] = hash(k),
        fresh = !m.has(k);
      if (op === "put") {
        if (m.size >= 96 && fresh) throw Error("演示最多 96 个键。");
        let old = m.get(k);
        m.set(k, f.value);
        msg.push(
          fresh ? "加入新键" : `相同键覆盖 ${old} → ${f.value}，size 不变`,
        );
        if (!fresh && old !== f.value) p.done("以相同键更新了值");
      }
      if (op === "remove") {
        if (m.delete(k)) {
          msg.push("已删除 " + k);
          if (tree.has(idx)) {
            removed = true;
            tree.delete(idx);
          }
        } else msg.push("未找到");
      }
      if (op === "get")
        msg.push(m.has(k) ? "命中 " + m.get(k) : "未找到 → null");
      const count = groups()[idx].length;
      if (count >= 2 && op === "put" && fresh)
        p.done("在同一个桶插入了不同的键");
      if (count >= 9 && n >= 64 && !removed) tree.add(idx);
      if (
        ((op === "put" && fresh) || op === "加入冲突键") &&
        (m.size > n * 0.75 || (count >= 9 && n < 64))
      ) {
        const prev = n;
        n *= 2;
        msg.push(`扩容 ${prev} → ${n}。高位决定留在原桶还是移动 ${prev} 格。`);
        for (let key of m.keys())
          changes.push(`${key}：${bucket(key, prev)} → ${bucket(key)}`);
        tree = new Set(
          groups().flatMap((a, i) =>
            tree.has(i % prev) && a.length > 6 ? [i] : [],
          ),
        );
      }
      const id = bucket(k);
      return (
        log(
          `${k}.hashCode() = ${h}\n${h} ^ (${h} >>> 16) = ${t}\n${t} & ${n - 1} = ${id}　·　size ${m.size} / 阈值 ${n * 0.75}`,
        ) +
        e(msg.join(" ")) +
        `<div class="buckets">${groups()
          .map(
            (a, j) =>
              `<div class="${id === j ? "focus" : ""}"><small>${j}</small> ${tree.has(j) ? "红黑树 · " : ""}${a.map((x) => `<code>${e(x)}=${e(m.get(x))}</code>`).join(tree.has(j) || removed ? "　" : " → ") || "∅"}</div>`,
          )
          .join("")}</div>` +
        (changes.length ? log(changes.join("　")) : "") +
        (removed ? "删除后只显示成员，不推断树形与退化时机。" : "")
      );
    },
    "OpenJDK 17 · String 键、初始表长 4、负载因子 0.75。向已有 8 项的链表加第 9 项时尝试树化，容量不足 64 先扩容。树化示例重置到 64 桶。只模拟树化条件与桶成员，省略树旋转和删除后的树形判断。",
  );
}
function mount(root, id, check, done, visit) {
  const fn = types[id];
  if (!root || !fn) return;
  function panel(name, controls, update, help) {
    root.innerHTML = `<div class="labhead"><b>${relic({ list: 8, hash: 9, thread: 9, atomic: 9, queue: 8, token: 1, vector: 4, rag: 6, tool: 2, graph: 2, guard: 11, protocol: 2, gc: 7, latency: 4 }[id] ?? (name.includes("Java") ? 0 : 11))}${name}</b><button data-reset>重置</button></div><small>${help}</small><form>${controls}</form><section aria-live="polite"></section>`;
    const form = root.querySelector("form"),
      view = root.querySelector("section");
    function run(op) {
      try {
        view.innerHTML = update(op, Object.fromEntries(new FormData(form)));
        const focus = view.querySelector(".buckets .focus");
        if (focus)
          focus.parentElement.scrollTop =
            focus.offsetTop - focus.parentElement.offsetTop - 45;
      } catch (err) {
        view.innerHTML = log(err.message);
      }
    }
    form.onsubmit = (ev) => ev.preventDefault();
    form.onclick = (ev) => {
      const op = ev.target.dataset.op;
      if (op) {
        visit();
        run(op);
      }
    };
    root.querySelector("[data-reset]").onclick = () =>
      mount(root, id, check, done, visit);
    run();
  }
  panel.check = check;
  panel.done = done;
  fn(panel, id);
}
function concurrency(p, id) {
  let val,
    start,
    mode,
    ts = [],
    history = [],
    lock = null,
    last,
    previous = "";
  p(
    "调度器 · 共享计数器",
    S("m", "策略", ["普通读写", "互斥锁", "原子加一", "双锁死锁"]) +
      F("n", "线程数", 2, 3) +
      F("v", "初值", 0, 4) +
      B("创建线程", "轮流运行", "运行 T1", "运行 T2", "运行 T3", "运行 T4"),
    (op, f) => {
      if (!op || op === "创建线程") {
        const n = num(f.n, 2, 4),
          v = num(f.v, 0, 10000);
        if (ts.length) previous = `上次 ${mode} · 共享值 ${val}`;
        mode = f.m;
        start = val = v;
        last = null;
        lock = null;
        ts = Array.from({ length: n }, () => ({ phase: 0, msg: "就绪" }));
        history = ts.map((_, i) => "创建 T" + (i + 1));
      } else {
        const i =
          op === "轮流运行"
            ? Array.from(
                { length: ts.length },
                (_, j) => ((last ?? -1) + 1 + j) % ts.length,
              ).find((j) => ts[j].phase !== 2)
            : Number(op.at(-1)) - 1;
        const t = ts[i];
        if (!t || t.phase === 2) throw Error("请选择已创建且尚未完成的线程");
        if (last != null && last !== i)
          history.push(`切换 T${last + 1} → T${i + 1}`);
        last = i;
        if (mode === "双锁死锁") {
          if (i >= 2) throw Error("双锁示例请交替运行 T1 和 T2");
          if (!t.phase) {
            t.phase = 1;
            t.msg = "持有 " + ["A", "B"][i];
          } else if (ts[1 - i].phase === 1) {
            t.msg = "持有 " + ["A", "B"][i] + "，阻塞等待 " + ["B", "A"][i];
            t.block = true;
          } else {
            t.phase = 2;
            t.msg = "取得两把锁并释放";
          }
          if (ts.every((t, j) => j >= 2 || t.block)) {
            history.push("循环等待 → 死锁");
            p.done("复现了循环等待");
          }
        } else if (mode === "原子加一") {
          t.msg = "原子更新 → " + ++val;
          t.phase = 2;
        } else if (lock !== null && lock !== i) {
          t.msg = "阻塞 · 等待 T" + (lock + 1);
          t.block = true;
        } else if (t.phase === 0) {
          if (mode === "互斥锁") lock = i;
          t.local = val;
          t.msg = (lock === i ? "持锁 · " : "") + "读 " + val;
          t.phase = 1;
        } else {
          val = t.local + 1;
          t.phase = 2;
          t.msg = `写 ${t.local}+1 → ${val}`;
          if (lock === i) {
            lock = null;
            t.msg += " · 释放锁";
            ts.forEach((x, j) => {
              if (x.block) {
                x.block = false;
                x.msg = "唤醒 · 重新竞争";
                history.push("唤醒 T" + (j + 1));
              }
            });
          }
        }
        history.push("T" + (i + 1) + " " + t.msg);
        if (mode !== "双锁死锁" && ts.every((t) => t.phase === 2)) {
          history.push(
            val === start + ts.length
              ? "本轮没有丢失更新"
              : "丢失了 " + (start + ts.length - val) + " 次更新",
          );
          p.done(history.at(-1));
        }
      }
      return (
        cells(
          ts.map((t, i) => `T${i + 1} ${t.msg}`),
          last,
        ) +
        `共享值 <b>${val}</b>　${mode === "双锁死锁" ? "双锁按相反顺序申请" : `目标 ${start + ts.length}`}　${previous}` +
        log(history.slice(-12).join("\n"))
      );
    },
    "确定性教学调度。改参数后点创建线程。先让两线程各读一次再写，换互斥策略重试。双锁示例按 1、2、1、2 执行。原子指令合并为一步。",
  );
}
function pool(p) {
  let slots = [],
    queue = [],
    ticket = 0,
    limit;
  p(
    "固定线程池",
    F("n", "工作线程", 1, 3) +
      F("q", "队列容量", 1, 3) +
      B("创建", "提交", "完成一项"),
    (op, f) => {
      let msg = "";
      if (!op || op === "创建") {
        slots = new Array(num(f.n, 1, 6)).fill(null);
        limit = num(f.q, 1, 8);
        queue = [];
        ticket = 0;
      } else if (op === "提交") {
        const i = slots.indexOf(null),
          task = "任务 " + ++ticket;
        if (i >= 0) slots[i] = task;
        else if (queue.length < limit) queue.push(task);
        else {
          msg = task + " 被拒绝，线程与队列已满";
          p.done("触发有界队列拒绝策略");
        }
      } else {
        let i = slots.findIndex(Boolean);
        if (i >= 0) {
          msg = slots[i] + " 完成";
          slots[i] = queue.shift() || null;
        }
      }
      return (
        cells(slots.map((v, i) => "T" + (i + 1) + " · " + (v || "空闲"))) +
        "等待队列" +
        cells(queue.length ? queue : ["空"]) +
        msg
      );
    },
    "固定大小、先进先出、满载拒绝。完成操作选第一个忙碌线程。修改参数后重新创建。",
  );
}
function memory(p) {
  let stack = [{}],
    heap = [],
    trace = [];
  p(
    "JVM · 栈帧与可达性",
    S("x", "局部变量", ["a", "b"]) +
      B(
        "新建对象",
        "调用方法",
        "复制给另一变量",
        "清空引用",
        "返回",
        "模拟 GC",
      ),
    (op, f) => {
      const x = f.x,
        other = x === "a" ? "b" : "a",
        frame = stack.at(-1);
      let line = "";
      if (op === "新建对象") {
        frame[x] = "#" + (trace.length + 1);
        heap.push(frame[x]);
        line = `${x} = new Object();`;
      }
      if (op === "调用方法") {
        if (stack.length > 6) throw Error("请先返回一层");
        stack.push({ a: frame[x] });
        line = `call(${x}); // 形参 a`;
      }
      if (op === "返回") {
        if (stack.length === 1) throw Error("当前已经在 main");
        stack.pop();
        line = "return;";
      }
      if (op === "复制给另一变量") {
        frame[other] = frame[x];
        line = `${other} = ${x};`;
      }
      if (op === "清空引用") {
        frame[x] = null;
        line = `${x} = null;`;
      }
      const roots = stack.flatMap(Object.values);
      if (op === "模拟 GC") {
        const n = heap.length;
        heap = heap.filter((o) => roots.includes(o));
        line = "模拟回收 " + (n - heap.length) + " 个对象";
        if (n > heap.length) p.done(line);
      }
      if (line) trace.push(line);
      return (
        log(trace.slice(-4).join("\n") || "main()") +
        "线程栈 · 顶帧在上" +
        cells(
          stack
            .map(
              (s, i) =>
                `${i ? "call" : "main"}　a → ${s.a || "null"}　b → ${s.b || "null"}`,
            )
            .reverse(),
          0,
        ) +
        "堆" +
        cells(heap.map((h) => h + (roots.includes(h) ? " 可达" : " 可回收")))
      );
    },
    "每次执行一条伪代码。两个局部变量初始为空，仅追踪栈根至对象的直接引用。模拟回收与真实收集时机无关。",
  );
}
function network(p) {
  let dns = false,
    conn = false,
    tls,
    cookie = false,
    session = false,
    seq = [],
    i = 0;
  p(
    "网络 · 报文时间线",
    S("proto", "协议", ["HTTPS", "HTTP"]) +
      S("path", "请求", ["登录", "查看个人页", "注销"]) +
      S("failure", "网络", ["正常", "模拟响应超时"]) +
      B("发送", "下一包", "完成传输", "断开", "清除 Cookie"),
    (op, f) => {
      const step = () => {
        if (i < seq.length) {
          const [msg, fn] = seq[i++];
          fn?.();
        }
      };
      if (op === "发送") {
        if (i < seq.length) throw Error("请先完成当前传输");
        const secure = f.proto === "HTTPS",
          reuse = conn && tls === secure;
        seq = [];
        i = 0;
        if (!dns)
          seq.push(["客户端 ⇄ DNS　域名解析为示例地址", () => (dns = true)]);
        if (!reuse) {
          conn = false;
          seq.push(
            ["客户端 → 服务端　SYN"],
            ["服务端 → 客户端　SYN + ACK"],
            [
              "客户端 → 服务端　ACK",
              () => {
                conn = true;
                tls = secure;
              },
            ],
          );
          if (secure)
            seq.push(
              ["客户端 → 服务端　ClientHello"],
              ["服务端 ⇄ 客户端　协商密钥、验证证书与握手完成"],
            );
        } else seq.push(["复用现有 TCP 连接"]);
        seq.push([
          `客户端 → 服务端　${f.path === "查看个人页" ? "GET /me" : "POST " + (f.path === "登录" ? "/login" : "/logout")}${cookie && secure ? "　Cookie: sid=7" : ""}`,
          () => {
            if (f.path === "登录") session = true;
            if (f.path === "注销" && cookie && secure) session = false;
          },
        ]);
        seq.push(
          f.failure !== "正常"
            ? [
                "等待超时 · 服务端可能已处理，客户端关闭连接",
                () => (conn = false),
              ]
            : f.path === "登录"
              ? [
                  "服务端 → 客户端　200 · Set-Cookie: sid=7; Secure",
                  () => (cookie = secure),
                ]
              : [
                  "服务端 → 客户端　" +
                    ((session && cookie && secure) || f.path === "注销"
                      ? "200"
                      : "401"),
                ],
        );
        step();
      }
      if (op === "断开" && conn && i === seq.length) {
        i = 0;
        seq = [
          ["客户端 → FIN"],
          ["服务端 → ACK"],
          ["服务端 → FIN"],
          ["客户端 → ACK · TIME_WAIT", () => (conn = false)],
        ];
        step();
      }
      if (op === "下一包") step();
      if (op === "完成传输") while (i < seq.length) step();
      if (op === "清除 Cookie" && i === seq.length) cookie = false;
      if (
        seq.length &&
        i === seq.length &&
        seq.some((x) => x[0].includes("复用"))
      )
        p.done("通过复用连接发送请求");
      return (
        cells([
          "客户端 " + (cookie ? "sid=7" : "无 Cookie"),
          conn ? "TCP 已连接" : "未连接",
          session ? "服务端会话有效" : "无会话",
        ]) +
        log(
          seq
            .slice(0, i)
            .map(([s], j) => `${j === i - 1 ? "▶" : "·"} ${s}`)
            .join("\n") || "从登录开始，再查看个人页。",
        )
      );
    },
    "同一域名的 HTTP/1.1 教学模拟，简化 TLS、缓存与报文分段。Secure Cookie 仅随 HTTPS 请求发送。",
  );
}
function spring(p) {
  let db = { 7: "Java" },
    steps = [],
    i = 0;
  p(
    "接口跟踪 · /titles/{id}",
    S("method", "请求", ["GET", "POST", "DELETE"]) +
      F("id", "路径编号", 7, 4) +
      S("user", "身份", ["管理员", "访客"]) +
      '<label>JSON<input name="json" value=\'{"name":" SQL "}\' size="17"></label>' +
      B("发送", "单步", "执行到底"),
    (op, f) => {
      const add = (name, src, res, apply) =>
        steps.push({ name, src, res, apply });
      if (op === "发送") {
        steps = [];
        i = 0;
        let status = 200,
          result = "",
          data;
        add("路由", "dispatch(method, path)", f.method + " /titles/" + f.id);
        if (f.method === "DELETE") status = 405;
        else if (!/^\d{1,6}$/.test(f.id)) status = 400;
        else {
          if (f.method === "POST") {
            try {
              data = JSON.parse(f.json);
            } catch {}
            if (typeof data?.name !== "string" || !data.name.trim())
              status = 400;
          }
          add(
            "参数绑定",
            "bind(id, body); validate(form)",
            status === 400 ? "请求体不合法或 name 为空" : "校验通过",
          );
          if (status === 200) {
            add("Controller", "return service.handle(id, form)", f.id);
            if (f.user === "访客" && f.method === "POST") status = 403;
            add(
              "Service",
              "authorize(user, action)",
              status === 403 ? "无写权限" : "允许操作",
            );
            if (status === 200) {
              const write = f.method === "POST",
                k = Number(f.id);
              add(
                "Mapper",
                write ? "upsert(#{id}, #{name})" : "find(#{id})",
                "绑定 id = " + k,
              );
              if (write) {
                result = data.name.trim();
                add(
                  "Database",
                  "INSERT … ON DUPLICATE KEY UPDATE",
                  result,
                  () => (db[k] = result),
                );
              } else {
                result = db[k];
                if (!result) status = 404;
                add("Database", "SELECT name WHERE id = ?", result || "空结果");
              }
            }
          }
        }
        add(
          "Response",
          "return response(status, body)",
          status +
            " " +
            (result ||
              {
                400: "参数错误",
                403: "无权限",
                404: "未找到",
                405: "方法不支持",
              }[status]),
        );
      }
      if (op === "单步" || op === "执行到底")
        while (i < steps.length - 1) {
          steps[++i].apply?.();
          if (op === "单步") break;
        }
      if (!steps.length) return "试试编号 8，或者以访客身份提交 POST。";
      if (i === steps.length - 1 && steps[i].res.startsWith("403"))
        p.done("复现权限不足，在数据库前截断");
      return (
        chain(
          steps.map((s) => s.name),
          i,
        ) +
        log(
          steps
            .slice(0, i + 1)
            .map((s, j) => (i === j ? "▶ " : "  ") + s.src + "　" + s.res)
            .join("\n"),
        ) +
        log(JSON.stringify(db))
      );
    },
    "Spring 分层教学模型，展示实际执行到的伪代码。POST 为管理员新增或修改，GET 公开读取。重新发送会放弃未执行的步骤。",
  );
}
function database(p, id) {
  if (["tx", "isolation"].includes(id)) {
    let value = 100,
      lock = "",
      sessions = {},
      events = [];
    p(
      "双会话 · 单行余额",
      S("who", "会话", ["A", "B"]) +
        S("iso", "隔离级别", ["可重复读", "读已提交"]) +
        F("x", "新余额", 70, 4) +
        B("BEGIN", "SELECT", "UPDATE", "COMMIT", "ROLLBACK"),
      (op, f) => {
        let key = f.who,
          t = sessions[key];
        if (op) {
          let result = "";
          if (op === "BEGIN") {
            if (t) throw Error("当前会话已有事务");
            sessions[key] = { iso: f.iso };
            result = f.iso;
          } else if (!t) throw Error("请先在当前会话 BEGIN");
          else if (op === "SELECT") {
            if (t.iso === "可重复读") t.snap ??= value;
            result = "普通读 → " + (t.local ?? t.snap ?? value);
          } else if (op === "UPDATE") {
            if (lock && lock !== key) {
              result = `等待 ${lock} 释放行锁，释放后请手动重试`;
              p.done("复现了同一行的写锁竞争");
            } else {
              t.local = num(f.x, 0, 10000);
              lock = key;
              result = "暂存 " + t.local;
            }
          } else {
            if (op === "COMMIT") value = t.local ?? value;
            if (key === lock) lock = "";
            delete sessions[key];
            result = "已提交余额 " + value;
          }
          events.push(`${key} · ${op}　${result}`);
        }
        return (
          cells(["余额 " + value, "行锁 " + (lock || "空闲")]) +
          cells(
            ["A", "B"].map((k) => {
              let t = sessions[k];
              return (
                k +
                " · " +
                (t
                  ? t.iso +
                    " 快照 " +
                    (t.snap ?? "—") +
                    " 写入 " +
                    (t.local ?? "—")
                  : "未开启")
              );
            }),
          ) +
          log(
            events.slice(-8).join("\n") ||
              "A 普通读后，切到 B 更新并提交，再让 A 读一次。",
          )
        );
      },
      "InnoDB 单行简化模型。BEGIN 时选级别，可重复读首次普通读建立快照。写锁冲突以立即提示代替排队，省略范围锁与撤销链。",
    );
    return;
  }
  if (id === "index") {
    p(
      "B+ 树 · 点查询",
      F("key", "查找主键", 14, 5) + B("查询"),
      (_, f) => {
        const n = num(f.key, 0, 50),
          rows = Array.from({ length: 16 }, (_, i) => i * 2 + 2),
          g = n < 18 ? 0 : 1,
          index = g * 2 + (n >= 10 + 16 * g ? 1 : 0),
          found = rows.indexOf(n);
        return (
          "根页" +
          cells(["分隔键 18"], 0) +
          "内页" +
          cells(["< 18　分隔键 10", "≥ 18　分隔键 26"], g) +
          "叶页" +
          cells(
            Array.from({ length: 4 }, (_, j) =>
              rows.slice(j * 4, j * 4 + 4).join(" · "),
            ),
            index,
          ) +
          log(
            `索引路径　根 → 内页 ${g + 1} → 叶页 ${index + 1}\n${found < 0 ? "无匹配" : "命中 " + n}　顺序扫描需检查 ${found < 0 ? 16 : found + 1} 行`,
          )
        );
      },
      "固定 16 行的教学树，叶页容量 4，等值走右边。访问 3 个逻辑页与扫描行数是不同单位，不代表 MySQL 实测耗时。",
    );
    return;
  }
  p(
    "关系查询 · 执行顺序",
    S("j", "连接", ["LEFT JOIN", "INNER JOIN"]) +
      F("min", "最低分", 70, 3) +
      S("order", "总分排序", ["DESC", "ASC"]) +
      B("执行"),
    (op, f) => {
      const min = num(f.min, 0, 100),
        rows = [
          ["林", 90],
          ["林", 80],
          ["周", 65],
        ],
        kept = rows.filter((x) => x[1] >= min);
      let joined = ["林", "周", "许"].flatMap((name) => {
        let a = kept.filter((x) => x[0] === name);
        return a.length || f.j === "INNER JOIN" ? a : [[name, null]];
      });
      const groups = Array.from(new Set(joined.map((x) => x[0])), (k) => [
        k,
        joined.reduce((s, [a, x]) => s + (a === k ? x || 0 : 0), 0),
      ]);
      const show = (a) => a.map(([n, x]) => n + " " + (x ?? "NULL"));
      return (
        log(
          `SELECT s.name, COALESCE(SUM(c.points),0) total\nFROM students s ${f.j}\n (SELECT * FROM scores WHERE points>=${min}) c ON s.id=c.sid\nGROUP BY s.id,s.name ORDER BY total ${f.order};`,
        ) +
        "子查询 WHERE" +
        cells(show(kept)) +
        "JOIN" +
        cells(show(joined)) +
        "GROUP BY" +
        cells(show(groups)) +
        "ORDER BY" +
        cells(
          show(
            groups.sort((a, b) => (a[1] - b[1]) * (f.order === "ASC" ? 1 : -1)),
          ),
        )
      );
    },
    "按编辑器预置的学生与成绩数据推演逻辑顺序，空区域代表无结果。可将查询复制到下方 SQLite 验证。",
  );
}
function cache(p) {
  let db = new Map([["book", "Java"]]),
    data = new Map(),
    clock = 0,
    reads = 0,
    events = [];
  p(
    "缓存 · 虚拟时钟",
    F("cmd", "命令", "SET book Java", 19) +
      F("time", "前进秒数", 5, 4) +
      B("执行", "前进时间", "接口读取", "更新源数据", "穿透", "击穿", "雪崩"),
    (op, f) => {
      let [cmd, k = "book", x] = f.cmd.trim().split(/\s+/),
        msg = "";
      const expire = () => {
        for (const [key, r] of data) if (r.end <= clock) data.delete(key);
      };
      function read(key) {
        if (data.has(key)) return "命中 " + data.get(key).v;
        reads++;
        const v = db.get(key);
        if (v) data.set(key, { v, end: clock + 10 });
        return "未命中 → 回源 " + (v || "无记录");
      }
      if (op === "执行") {
        switch (cmd.toUpperCase()) {
          case "SET":
            if (!x) throw Error("SET key value");
            data.set(k, { v: x, end: Infinity });
            msg = "OK";
            break;
          case "GET":
            msg = data.get(k)?.v ?? "(nil)";
            break;
          case "DEL":
            msg = Number(data.delete(k));
            break;
          case "EXPIRE": {
            const time = num(x, 0, 3600);
            msg = Number(data.has(k));
            if (msg) data.get(k).end = clock + time;
            break;
          }
          default:
            throw Error("支持 SET / GET / DEL / EXPIRE，例如 EXPIRE book 5");
        }
      } else if (op === "前进时间") {
        clock += num(f.time, 0, 3600);
        msg = "时间推进";
      } else if (op === "更新源数据") {
        db.set("book", db.get("book") === "Java" ? "新版" : "Java");
        msg = "只改数据库，再做接口读取观察旧值";
      } else if (op === "接口读取") {
        msg = read(k);
        if (db.get(k) !== data.get(k)?.v) p.done("观察到数据库和缓存不一致");
      } else if (op === "穿透") {
        data.delete("missing");
        db.delete("missing");
        for (let i = 0; i < 6; i++) {
          read("missing");
        }
        msg = "模拟 6 次查不存在的编号，未缓存空值，6 次均回源。";
      } else if (op) {
        let keys = op === "击穿" ? ["book"] : ["book", "sql", "ai"];
        for (let key of keys) {
          if (!db.has(key)) db.set(key, key);
          data.set(key, { v: db.get(key), end: clock + 1 });
        }
        clock++;
        expire();
        reads += 6;
        for (let key of keys)
          data.set(key, { v: db.get(key), end: clock + 10 });
        msg = `${keys.length} 个键同时过期，假设 6 个请求均在首个结果返回前到达，无合并时回源 6 次，按键合并后 ${keys.length} 次。`;
      }
      expire();
      if (op) events.push(`${clock}s　${op === "执行" ? f.cmd : op} → ${msg}`);
      return (
        cells([
          "时间 " + clock + "s",
          "数据库 book=" + db.get("book"),
          "累计回源 " + reads,
        ]) +
        cells(
          [...data].map(
            ([k, x]) =>
              `${k}=${x.v} · ${isFinite(x.end) ? x.end - clock + "s" : "常驻"}`,
          ),
        ) +
        log(
          events.slice(-6).join("\n") ||
            "先写入，再执行 EXPIRE book 5，推进 5 秒。",
        )
      );
    },
    "Redis 字符串与 TTL 的内存教学模型。接口读取复用命令中的键。穿透、击穿、雪崩使用预设的并发条件，不连接真实数据库。",
  );
}
function rag(p) {
  const doc =
    "A 型蓝灯表示系统就绪，可以使用。B 型蓝灯表示预热，请稍候。A 型红灯请检查滤网。";
  p(
    "检索实验 · 证据来自哪里",
    `<label style="width:100%">资料<textarea name="doc" rows="3" maxlength="1500">${doc}</textarea></label>` +
      F("q", "检索词", "蓝灯", 12) +
      F("len", "切片长度", 17, 3) +
      F("over", "重叠", 1, 3) +
      F("k", "Top-K", 2, 2) +
      B("检索", "恢复示例"),
    (op, f) => {
      if (op === "恢复示例") {
        document.querySelector("#lab textarea").value = doc;
        f.doc = doc;
      }
      const n = num(f.len, 3, 200),
        ov = num(f.over, 0, n - 1),
        k = num(f.k, 1, 8);
      const tokens = (s) =>
        Array.from(s.toLowerCase()).filter((x) => /[\p{L}\p{N}]/u.test(x));
      const vector = (s) => {
        let m = new Map();
        for (let t of tokens(s)) m.set(t, 1 + (m.get(t) || 0));
        return m;
      };
      const q = vector(f.q),
        norm = (m) => Math.hypot(...m.values()),
        chars = Array.from(f.doc);
      if (!q.size || !chars.length) throw Error("请填写文档和有效检索词");
      let chunks = [];
      for (let i = 0; i < chars.length; i += n - ov) {
        let s = chars.slice(i, i + n).join(""),
          m = vector(s),
          score =
            [...q].reduce((r, [t, c]) => r + c * (m.get(t) || 0), 0) /
            (norm(m) * norm(q) || 1);
        chunks.push({
          s,
          score,
          id: chunks.length + 1,
          vec: [...q.keys()].map((t) => m.get(t) || 0),
        });
        if (i + n >= chars.length) break;
      }
      const order = [...chunks].sort((a, b) => b.score - a.score),
        top = order.slice(0, k),
        best = top.find((x) => x.s.toLowerCase().includes(f.q.toLowerCase()));
      if (op === "检索" && (f.doc !== doc || n !== 17 || ov !== 1 || k !== 2))
        p.done("改动资料或参数并重新计算了候选");
      return `查询向量${cells([...q].map(([t, c]) => t + " × " + c))}切片与向量（只列查询维度）${log(chunks.map((x) => `#${x.id} [${x.vec}] ${x.s}`).join("\n"))}余弦排序${log(order.map((x) => `#${x.id}　${x.score.toFixed(3)}`).join("　"))}上下文${log(top.map((x) => `[${x.id}] ${x.s}`).join("\n"))}模拟回答${log(best ? `[${best.id}] ${best.s}` : "没有完整匹配的词组，资料不足。")}`;
    },
    "本地字符词频向量，按完整向量算余弦。回答只摘录首个含完整检索词的候选，无法理解语义或验证事实。",
  );
}
function agent(p, id) {
  let memory = "",
    history = [],
    stage = 0;
  const settings = {
    tool: ["工具契约", "查工单7"],
    policy: ["停止条件", "查工单7"],
    state: ["多轮指代", "它呢"],
    graph: ["路由与分支", "设备 E01"],
    protocol: ["工具发现", "设备 E01"],
    guard: ["权限边界", "查工单8"],
  }[id];
  p(
    "Agent · " + settings[0],
    F("q", "任务", settings[1], 16) +
      F("prompt", "提示词", "允许查询", 12) +
      S("tool", "开放工具", ["全部", "仅手册", "仅工单"]) +
      S("fault", "工具状态", ["正常", "首次失败", "持续失败", "参数错误"]) +
      F("max", "调用上限", 2, 3) +
      B("运行一轮", "前一节点", "后一节点", "清除记忆"),
    (op, f) => {
      if (op === "清除记忆") {
        memory = "";
        history = [];
        stage = 0;
      }
      if (op === "运行一轮") {
        const limit = num(f.max, 0, 5),
          id = f.q.match(/工单\s*(\d+)/)?.[1] || (/它/.test(f.q) ? memory : ""),
          manual = /手册|设备/.test(f.q),
          tool = manual ? "手册" : id ? "工单" : "追问",
          arg = manual ? f.q.match(/E\d\d/)?.[0] : id;
        history = [
          "输入　" + f.q,
          "提示　" + f.prompt,
          "计划　" +
            (f.prompt.includes("只追问") ? "先澄清" : "识别对象 → 校验 → 读取"),
          "意图　" + tool,
        ];
        let result = "请提供明确的本人编号或设备型号。";
        if (!f.prompt.includes("只追问") && arg) {
          const value = f.fault === "参数错误" ? "？" : arg;
          history.push(`选择　${tool}(${JSON.stringify(value)})`);
          if (!["全部", "仅" + tool].includes(f.tool)) result = "工具未开放";
          else if (value === "？" || value === "0")
            result = "参数不合法，未执行";
          else if (!manual && value !== "7") result = "不可访问，未执行";
          else {
            result = "预算用尽，已停止";
            for (let j = 1; j <= limit; j++) {
              let fail =
                f.fault === "持续失败" || (f.fault === "首次失败" && j === 1);
              history.push(
                `第 ${j} 次${j > 1 ? "重试" : "调用"} → ${fail ? "临时错误" : "成功"}`,
              );
              if (fail) continue;
              result = manual
                ? value === "E01"
                  ? "检查滤网"
                  : "暂无资料"
                : "OPEN";
              if (!manual) memory = value;
              break;
            }
            if (f.fault === "首次失败" && limit > 1)
              p.done("复现工具失败后的有限重试");
          }
        }
        history.push("记忆　" + (memory || "空"), "最终回答　" + result);
        stage = history.length - 1;
        if (tool === "工单" && /它/.test(f.q) && result === "OPEN")
          p.done("根据会话记录完成指代查询");
        if (result === "不可访问，未执行") p.done("演示了权限不足时拒绝调用");
      }
      if (op === "前一节点") stage = Math.max(0, stage - 1);
      if (op === "后一节点") stage = Math.min(history.length - 1, stage + 1);
      return (
        (id === "protocol"
          ? log(
              "tools/list → lookup(ticketId), manual(device)\n本地契约示意，未连接 MCP 服务。",
            )
          : "") +
        (history.length
          ? chain(
              history.map((x) => x.split("　")[0]),
              stage,
            ) +
            log(
              history.map((x, i) => (i === stage ? "▶ " : "  ") + x).join("\n"),
            )
          : "可查询本人工单 7、设备 E01，或继续问“它呢”。")
      );
    },
    "本地规则模拟。提示词包含“只追问”会跳过工具，其他文字作为上下文记录。调用上限含首次尝试，仅临时故障会重试。仅保留本页成功授权的工单号。前后节点用于回放。",
  );
}
function mini(p, id) {
  let buf = "",
    snap = "",
    arr = ["A", "B"],
    seen = new Set(),
    i = 0;
  const experiments = {
    builder: [
      "字符串缓冲区",
      F("x", "文字", "Java") + B("追加", "取快照", "清空缓冲区"),
      (op, f) => {
        if (op === "追加") buf += f.x;
        if (op === "取快照") snap = buf;
        if (op === "清空缓冲区") buf = "";
        return cells(["长度 " + buf.length, "当前 " + buf, "快照 " + snap]);
      },
    ],
    time: [
      "同一瞬间的日期",
      F("hour", "UTC 小时", 17, 3) +
        S("zone", "固定时差", ["+8", "+0", "-5"]) +
        B("换算"),
      (_, f) => {
        let d = new Date(Date.UTC(2026, 3, 3, num(f.hour, 0, 23), 30));
        return chain([
          d.toISOString().slice(0, 16) + "Z",
          new Date(+d + Number(f.zone) * 3600000).toISOString().slice(0, 16),
        ]);
      },
    ],
    exception: [
      "整数解析的路径",
      F("x", "输入", "7x") + B("解析"),
      (_, f) =>
        chain(
          [
            "try",
            /^[+-]?\d+$/.test(f.x) && +f.x <= 2147483647 && +f.x >= -2147483648
              ? "输出 " + Number(f.x)
              : "catch · NumberFormatException",
            "finally",
          ],
          1,
        ),
    ],
    generic: [
      "泛型检查",
      S("kind", "List 声明", [
        "Integer",
        "? extends Number",
        "? super Integer",
      ]) +
        S("value", "add 参数", ["Integer", "Double"]) +
        B("检查"),
      (_, f) =>
        log(
          f.kind !== "? extends Number" && f.value === "Integer"
            ? "通过，可以写入 Integer"
            : "编译失败。实际容器可能只接受 Integer 或其他确定的 Number 子类。",
        ),
    ],
    queue: [
      "队首与队尾",
      F("x", "元素", "C") + B("offerLast", "push", "pollFirst", "pollLast"),
      (op, f) => {
        if (op === "push") arr.unshift(f.x);
        if (op === "offerLast") arr.push(f.x);
        const got =
          op === "pollFirst"
            ? arr.shift()
            : op === "pollLast"
              ? arr.pop()
              : undefined;
        return (
          cells(["头", ...arr, "尾"]) +
          e(op?.startsWith("poll") ? "取出 " + (got ?? "null") : "")
        );
      },
    ],
    interfaces: [
      "注入价格规则",
      F("x", "金额（分）", 99, 5) +
        S("rule", "规则", ["九折", "原价", "立减十"]) +
        B("计算"),
      (_, f) => {
        let x = num(f.x, 0, 1000000);
        return chain([
          "Cart",
          f.rule,
          (f.rule === "九折"
            ? Math.floor((x * 9) / 10)
            : f.rule === "原价"
              ? x
              : Math.max(0, x - 10)) + " 分",
        ]);
      },
    ],
    build: [
      "断言与构建阶段",
      F("x", "预期", "a") + B("模拟 package"),
      (_, f) =>
        chain(
          [
            "compile",
            "test",
            f.x === "a" ? "通过 → package" : "失败，实际为 a，停止打包",
          ],
          2,
        ),
    ],
    py: [
      "类型提示与动态类型",
      S("kind", "输入类型", ["str", "int"]) +
        F("x", "原文", " Java ") +
        B("调用"),
      (_, f) =>
        log(
          f.kind === "int"
            ? "AttributeError: 'int' object has no attribute 'strip'"
            : JSON.stringify(f.x.trim().toLowerCase()),
        ),
    ],
    dict: [
      "共享列表",
      F("x", "值", "8") + B("向浅复制追加", "向独立副本追加"),
      (op, f) => {
        if (op === "向浅复制追加") arr.push(f.x);
        return log(
          "原列表 " +
            JSON.stringify(arr) +
            "\n副本 " +
            JSON.stringify(op === "向独立副本追加" ? [...arr, f.x] : arr),
        );
      },
    ],
    io: [
      "迭代器位置",
      F("x", "逗号分隔", "A,B,C") + B("打开", "next", "list"),
      (op, f) => {
        if (op === "打开") {
          arr = f.x.split(",");
          i = 0;
        }
        let out = "";
        if (op === "next") out = i < arr.length ? arr[i++] : "StopIteration";
        if (op === "list") {
          out = JSON.stringify(arr.slice(i));
          i = arr.length;
        }
        return cells(arr, i) + log("剩余 " + (arr.length - i) + "　" + out);
      },
    ],
    async: [
      "异步等待",
      F("x", "请求 A · ms", 200, 4) + F("y", "请求 B · ms", 100, 4) + B("比较"),
      (_, f) => {
        let a = num(f.x, 1, 9999),
          b = num(f.y, 1, 9999);
        return cells([
          "串行 " + (a + b) + " ms",
          "并发等待 " + Math.max(a, b) + " ms",
          a === b ? "同时完成" : a < b ? "A 先完成" : "B 先完成",
        ]);
      },
    ],
    fastapi: [
      "请求校验",
      F("q", "查询", "Java") + F("x", "limit", 1, 3) + B("POST /find"),
      (_, f) =>
        log(
          !f.q || !/^([1-5])$/.test(f.x)
            ? "422 · 非空 q，limit 取 1 至 5"
            : "200 " +
                JSON.stringify(
                  ["Java", "JavaScript"]
                    .filter((x) => x.includes(f.q))
                    .slice(0, +f.x),
                ),
        ),
    ],
    model: [
      "回答与证据",
      F("x", "来源", "X") + F("y", "答案", "蓝") + B("核验"),
      (_, f) =>
        chain(
          [
            "A → 蓝",
            f.x + " → " + f.y,
            f.x === "A" && f.y === "蓝" ? "接受" : "拒绝",
          ],
          2,
        ),
    ],
    eval: [
      "按分母合并",
      F("x", "开发命中 / 12", 9, 3) + F("y", "封存命中 / 4", 2, 3) + B("合并"),
      (_, f) =>
        cells([
          "Hit@3　" + (num(f.x, 0, 12) + num(f.y, 0, 4)) + " / 16",
          "无依据的 4 题单独计数",
        ]),
    ],
    consistency: [
      "请求幂等",
      F("user", "用户", "A") +
        F("key", "请求号", "7") +
        F("x", "内容", "Java") +
        B("提交"),
      (op, f) => {
        const k = JSON.stringify([f.user, f.key]);
        let msg = "";
        if (op) {
          let past = arr.find((x) => x.k === k);
          if (past) msg = past.x === f.x ? "复用结果" : "409 · 内容冲突";
          else {
            arr.push({ k, x: f.x });
            msg = "首次写入";
          }
        }
        return log(
          msg +
            "\n" +
            arr
              .slice(2)
              .map((x) => x.k + " → " + x.x)
              .join("\n"),
        );
      },
    ],
    events: [
      "事件重投",
      F("x", "事件编号", "e7") + B("投递", "确认丢失后补发"),
      (op, f) => {
        let out = [];
        if (op)
          for (let j = 0; j < (op === "投递" ? 1 : 2); j++) {
            out.push(seen.has(f.x) ? "重复，跳过" : "消费成功");
            seen.add(f.x);
          }
        return chain(out) + log("已处理 " + [...seen].join(", "));
      },
    ],
    deploy: [
      "解析服务地址",
      S("x", "目标", ["localhost", "mysql"]) +
        S("y", "端口", ["3306", "18320"]) +
        B("从 Java 容器连接"),
      (_, f) =>
        chain([
          "Java 容器",
          f.x + ":" + f.y,
          f.x === "localhost"
            ? "指向自己"
            : f.y === "3306"
              ? "到达 MySQL"
              : "端口不匹配",
        ]),
    ],
  };
  const [name, form, calc] = experiments[id];
  p(
    name,
    form,
    calc,
    "本节小模型 · 修改输入后执行，完整语言行为以代码运行结果为准。",
  );
}
const types = {
  text: strings,
  list: arrays,
  hash: maps,
  thread: concurrency,
  atomic: concurrency,
  pool,
  gc: memory,
  rel: database,
  join: database,
  index: database,
  tx: database,
  isolation: database,
  network,
  http: network,
  spring,
  mvc: spring,
  mapper: spring,
  redis: cache,
  rag,
  tool: agent,
  policy: agent,
  state: agent,
  graph: agent,
  protocol: agent,
  guard: agent,
};
for (let id of "builder time exception generic queue interfaces build py dict io async fastapi model eval consistency events deploy".split(
  " ",
))
  types[id] = mini;
export { mount, types };
