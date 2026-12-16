// A bounded model of these examples, not a Java evaluator. Stop on unfamiliar
// statements so we never display an invented result for the user's program.
function simulate(l, source) {
  const code = source.split("\n"),
    seed = l.code.split("\n");
  const frames = [],
    list = [],
    map = new Map(),
    refs = [],
    output = [];
  let old, seen;
  const snapshot = (line, rows, caption, focus) =>
    frames.push({ line, rows, caption, focus, output: output.join("\n") });
  const item = (line, txt, token) => ({
    line,
    txt,
    from: code[line].indexOf(token),
    length: token.length,
  });
  if (code.length > 80 || source.length > 8000) return [];
  for (let i = 0; i < code.length; i++) {
    const s = code[i].trim();
    if (!s && l.id === "list") continue;
    let m, caption, focus;
    if (l.id === "list") {
      if (!frames.length && s === seed[0]) caption = "创建空列表";
      else if (!frames.length) return [];
      else if (
        (m =
          /^(String\s+old\s*=\s*)?log\.(add|set)\(\s*(?:(0|[1-9]\d*)\s*,\s*)?("[^"\\]*")\s*\);$/.exec(
            s,
          ))
      ) {
        const [, decl, op, index, token] = m;
        if (
          (decl && (op !== "set" || old !== undefined)) ||
          (op === "set" && index == null)
        )
          return [];
        focus = index == null ? list.length : +index;
        if (focus > list.length - (op === "set" ? 1 : 0)) {
          snapshot(
            i,
            [],
            "下标 " + focus + " 超出范围，当前 size 为 " + list.length,
          );
          frames.at(-1).error = true;
          return frames;
        }
        const row = item(i, token.slice(1, -1), token);
        if (op === "set") {
          const previous = list[focus].txt;
          if (decl) old = previous;
          caption = "替换下标 " + focus + "，返回 " + JSON.stringify(previous);
          list[focus] = row;
        } else {
          caption =
            focus === list.length
              ? "追加到尾部"
              : "向右移动 " + (list.length - focus) + " 项，写入下标 " + focus;
          list.splice(focus, 0, row);
        }
      } else if (s === "System.out.println(log);") {
        output.push("[" + list.map((r) => r.txt).join(", ") + "]");
        caption = "按下标顺序输出";
      } else if (s === "System.out.println(old);" && old !== undefined) {
        output.push(old);
        caption = "输出被替换的旧值";
      } else return [];
      snapshot(
        i,
        list.map((r, k) => ({ ...r, key: k })),
        caption + " · size " + list.length,
        focus,
      );
    } else if (l.id === "hash") {
      if (i < 2 && s === seed[i])
        caption = i === 0 ? "声明值类型 Key" : "创建空映射";
      else if (i === 2 || i === 3) {
        const found = s.match(/new Key\(("[^"\\]*")\),\s*(0|[1-9]\d*)/);
        if (
          !found ||
          Number(found[2]) > 2147483647 ||
          s.replace(found[0], "#") !==
            seed[i].replace(/new Key\("A"\), \d/, "#")
        )
          return [];
        focus = found[1].slice(1, -1);
        const before = map.get(focus)?.value;
        caption = before === undefined ? "插入新键" : "相同的键，合并两个值";
        map.set(focus, {
          ...item(i, focus, found[1]),
          key: focus,
          value: ((before || 0) + Number(found[2])) | 0,
        });
      } else if (i === 4 && s === seed[i]) {
        seen = map.size;
        caption = "复制键集合，大小为 " + seen;
      } else if (i === 5 && s.replace(/"[^"\\]*"/, '"A"') === seed[i]) {
        focus = s.match(/"([^"]*)"/)[1];
        output.push(String(map.get(focus)?.value ?? "null"));
        caption = "按值相等的键读取";
      } else if (i === 6 && s === seed[i]) {
        output.push(String(seen));
        caption = "输出不同键的数量";
      } else return [];
      snapshot(i, [...map.values()], caption, focus);
    } else {
      if (
        (m = /^String (raw|other) = (?:new String\()?("[^"\\]*")\)?;$/.exec(
          s,
        )) &&
        s.replace(m[2], i === 0 ? '" Java "' : '"java"') === seed[i]
      ) {
        refs.push({ ...item(i, m[2].slice(1, -1), m[2]), key: m[1] });
      } else if (i === 3 && s === "String other = key;") {
        refs.push({ key: "other", line: i, txt: refs[2].txt });
      } else if (s === seed[i]) {
        if (i === 1) refs.push({ key: "alias", line: i, txt: refs[0].txt });
        if (i === 2)
          refs.push({
            key: "key",
            line: i,
            txt: refs[0].txt
              .replace(
                /^[\t-\r\u001c-\u0020\u1680\u2000-\u2006\u2008-\u200a\u2028\u2029\u205f\u3000]+|[\t-\r\u001c-\u0020\u1680\u2000-\u2006\u2008-\u200a\u2028\u2029\u205f\u3000]+$/gu,
                "",
              )
              .toLowerCase(),
          });
        if (i >= 4)
          output.push(
            [
              "[" + refs[0].txt + "]",
              String(code[3].trim() === "String other = key;"),
              String(refs[2].txt === refs[3].txt),
            ][i - 4],
          );
      } else return [];
      snapshot(
        i,
        [...refs],
        [
          "字面量赋给 raw",
          "alias 与 raw 引用相同",
          "接收清理后的结果",
          s === "String other = key;"
            ? "other 和 key 引用相同"
            : "显式创建另一个对象",
          "原文保留两端空格",
          "比较引用",
          "比较内容",
        ][i],
        refs[i]?.key,
      );
    }
  }
  return frames;
}
export function trace(cm, box, l, esc) {
  if (!["list", "hash", "text"].includes(l.id)) return;
  const wrap = document.createElement("div"),
    board = document.createElement("section"),
    edit = box.querySelector(".edit");
  wrap.className = "liveExample";
  board.className = "trace";
  edit.before(wrap);
  wrap.append(edit, board);
  board.innerHTML = `<div class="traceTop"><b>示例推演</b><button data-move="-1" aria-label="上一步推演">‹</button><button data-move="1" aria-label="下一步推演">›</button></div><input type="range" aria-label="推演进度" min="0"><div class="traceState" aria-live="polite"></div>`;
  const slider = board.querySelector("input"),
    state = board.querySelector(".traceState");
  let frames = [],
    at = 0,
    line;
  function paint() {
    const f = frames[at];
    if (line) cm.removeLineClass(line, "background", "executing");
    line = f && cm.addLineClass(f.line, "background", "executing");
    slider.max = Math.max(0, frames.length - 1);
    slider.disabled = frames.length < 2;
    slider.value = at;
    for (const b of board.querySelectorAll("button"))
      b.disabled = !frames[at + Number(b.dataset.move)];
    if (!f) {
      state.textContent =
        "当前写法超出示例推演范围。可直接运行代码，或恢复初始代码。";
      return;
    }
    const positions = new Map(
      [...state.querySelectorAll("[data-line]")].map((el) => [
        el.dataset.line,
        el.getBoundingClientRect(),
      ]),
    );
    state.innerHTML = `<small>第 ${f.line + 1} 行 · ${esc(f.caption)}</small>
    <div class="memory">${f.rows.map((row, i) => `<label class="${f.focus === row.key ? "changed" : ""}" data-line="${row.line}"><small>${l.id === "hash" ? "键" : esc(row.key)}</small>${row.length ? `<input aria-label="修改第 ${row.line + 1} 行的字符串" data-cell="${i}" value="${esc(row.txt)}" maxlength="100">` : `<code>${esc(JSON.stringify(row.txt))}</code>`}${row.value !== undefined ? " → " + row.value : ""}</label>`).join("")}</div>
    ${f.output ? `<pre>${esc(f.output)}</pre>` : ""}<small>${f.error ? "请检查下标，运行可查看异常。" : "修改格中的文字，回车后同步源码。实际结果以运行为准。"}</small>`;
    if (
      document.documentElement.dataset.motion === "off" ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    for (const el of state.querySelectorAll("[data-line]")) {
      const prev = positions.get(el.dataset.line),
        now = el.getBoundingClientRect();
      el.animate(
        [
          prev
            ? {
                transform: `translate(${prev.x - now.x}px,${prev.y - now.y}px)`,
              }
            : { opacity: 0, transform: "translateY(-8px)" },
          { transform: "none", opacity: 1 },
        ],
        { duration: 320, easing: "cubic-bezier(.2,.72,.25,1)" },
      );
    }
  }
  function refresh() {
    const end = !frames.length || at === frames.length - 1;
    frames = simulate(l, cm.getValue());
    at = Math.max(0, Math.min(frames.length - 1, end ? frames.length - 1 : at));
    paint();
  }
  slider.oninput = () => {
    at = +slider.value;
    paint();
  };
  board.onclick = (e) => {
    if (e.target.dataset.move) {
      at += +e.target.dataset.move;
      paint();
    }
  };
  state.onkeydown = (e) => {
    if (e.key === "Enter") e.target.blur();
  };
  state.onchange = (e) => {
    const row = frames[at].rows[e.target.dataset.cell],
      value = e.target.value;
    if (/["\\]/.test(value)) {
      e.target.value = row.txt;
      e.target.insertAdjacentHTML("afterend", "请在代码中编辑转义字符");
      return;
    }
    cm.replaceRange(
      JSON.stringify(value),
      { line: row.line, ch: row.from },
      { line: row.line, ch: row.from + row.length },
      "+input",
    );
  };
  cm.on("changes", refresh);
  cm.refresh();
  frames = simulate(l, cm.getValue());
  at = Math.max(0, frames.length - 1);
  paint();
}
