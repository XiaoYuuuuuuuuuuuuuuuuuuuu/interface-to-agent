const names = ["Java 知识学院", "人工智能研究院", "智能体工坊", "系统架构之城"];
const points = [
  [23, 32],
  [77, 28],
  [22, 78],
  [77, 78],
];
// Recommended preparation only. Every lesson remains directly accessible.
const before = {
  text: "objects",
  builder: "text",
  numbers: "text",
  time: "numbers",
  exception: "numbers",
  generic: "objects",
  list: "generic",
  hash: "generic list",
  queue: "list",
  interfaces: "objects generic",
  build: "exception",
  rel: "objects",
  join: "rel",
  tx: "rel exception",
  network: "",
  http: "network",
  spring: "interfaces build",
  mvc: "spring http",
  mapper: "mvc join tx",
  redis: "hash mapper",
  py: "syntax",
  dict: "py",
  io: "dict",
  async: "io",
  fastapi: "http async",
  token: "py",
  model: "token io",
  vector: "token",
  rag: "model vector",
  eval: "rag",
  tool: "model fastapi",
  policy: "tool",
  state: "policy dict",
  graph: "state",
  guard: "graph rag",
  protocol: "tool guard",
  thread: "objects",
  atomic: "thread",
  pool: "atomic queue",
  gc: "thread",
  index: "join",
  isolation: "tx index",
  consistency: "isolation redis",
  events: "consistency queue",
  deploy: "network build",
  latency: "deploy pool",
  objects: "syntax",
  syntax: "",
};
const preferences = ["companion", "ambient", "motion"];
export function setup(root) {
  for (const k of preferences)
    root.dataset[k] =
      localStorage.getItem("lab.view." + k) === "off" ? "off" : "on";
  document.addEventListener("change", (e) => {
    const k = e.target.dataset.view;
    if (!preferences.includes(k)) return;
    root.dataset[k] = e.target.checked ? "on" : "off";
    localStorage.setItem("lab.view." + k, root.dataset[k]);
  });
}
export function settingsView() {
  return (
    "<h2>阅读与场景</h2>" +
    preferences
      .map(
        (k, i) =>
          `<label class="viewOption"><input type="checkbox" data-view="${k}" ${document.documentElement.dataset[k] === "on" ? "checked" : ""}>${["显示学习伙伴「星芒」", "书房萤火与灯光", "界面与演示动效"][i]}</label>`,
      )
      .join("") +
    "<small>自动遵循系统的减少动态效果设置。</small><hr>"
  );
}
const pose = [
  "守在书桌旁",
  "阅读",
  "思考",
  "查找错误",
  "鼓励",
  "完成练习",
  "庆祝",
  "休息",
];
export function fox(i) {
  return `<span class="fox f${i}" role="img" aria-label="星芒在${pose[i]}" style="--fx:${((i % 4) * 100) / 3}%;--fy:${i < 4 ? 0 : 100}%"></span>`;
}
export function relic(i) {
  return `<span class="relic scene-${i + 1}" aria-hidden="true" style="--ix:${((i % 4) * 100) / 3}%;--iy:${Math.floor(i / 4) * 50}%"></span>`;
}
export const scene = (i, extra = "") =>
  `<span aria-hidden="true" class="scene scene-${i} ${extra}" style="--sx:${((i - 1) % 2) * 100}%;--sy:${i > 2 ? 100 : 0}%"></span>`;
export const glow = Array.from(
  { length: 16 },
  (_, i) =>
    `<i style="left:${40 + ((i * 17) % 58)}%;top:${6 + ((i * 29) % 85)}%;animation-delay:-${(i * 3.71) % 10}s"></i>`,
).join("");
export function preview(stage) {
  const [x, y] = points[stage - 1];
  return `<button class="mapPreview" data-act="page:map" aria-label="查看学习地图"><span style="left:${x}%;top:${y}%">${names[stage - 1]}</span></button>`;
}
export function mapPage({ btn, I, study }) {
  return `<main class="atlas"><div class="atlasbar"><h1>学习地图</h1><div class="flex">${btn("page:courses", "返回课程", "quiet", "book")}${study.home()}</div></div>
    <div class="spread"><section><div class="viewport" aria-label="四个学习区域，聚焦后可以用方向键移动，使用加减键缩放" tabindex="0">
    <div class="terrain">
    <svg class="roads" viewBox="0 0 150 100" aria-label="推荐路径"><defs><path id="r1" d="M34 32Q68 26 81 35T115 28"/><path id="r2" d="M115 28C109 48 74 36 69 52S37 53 33 78"/><path id="r3" d="M33 78Q60 74 70 81T115 78"/></defs>
    ${[1, 2, 3].map((i) => `<g data-area="${i + 1}"><title>前往${names[i]}</title><use href="#r${i}"/><use href="#r${i}"/><use href="#r${i}"/></g>`).join("")}</svg>
    ${points.map(([x, y], i) => `<button class="region" data-area="${i + 1}" style="left:${x}%;top:${y}%"><b>${names[i]}</b><small></small></button>`).join("")}</div></div>
    <div class="mapTools"><button data-zoom="out" aria-label="缩小">−</button><button data-zoom="reset" title="重置视图">100%</button><button data-zoom="in" aria-label="放大">＋</button><small>放大后拖动 · 点击地标或路径</small></div></section>
    <section class="indexPane" aria-label="区域课程"></section></div>
    <div class="atlasBottom">${I("book")} 语法选读　${btn("go:syntax", "方法与数组", "link")}　${btn("go:objects", "类与实例", "link")}</div></main>`;
}
export function mountMap({
  current,
  lessons,
  chapters,
  stages,
  study,
  btn,
  esc,
  I,
}) {
  const view = document.querySelector(".viewport"),
    pane = document.querySelector(".indexPane");
  const find = (id) => lessons.find((l) => l.id === id);
  const here = current("courses");
  const status = (l) => {
    const [level] = study.evidence(l),
      [skill] = study.evidence(l, true);
    if ([level, skill].includes("建议复习")) return "建议复习";
    if (skill === "能够独立应用") return "独立应用";
    if (level === "已理解基本概念") return "概念掌握";
    return skill === "已完成动手实践" ? "已实践" : "";
  };
  const routeId = location.hash.split("/")[1];
  let selected = find(routeId) || here;
  const regions = [...view.querySelectorAll("button.region")];
  function show(id, focus = false) {
    selected = find(id);
    const stage = selected.stage || 1;
    const items = lessons.filter((l) => l.stage === stage);
    if (location.hash !== "#map/" + selected.id)
      history.replaceState(null, "", "#map/" + selected.id);
    regions.forEach((el, i) => {
      const s = i + 1,
        ls = lessons.filter((l) => l.stage === s);
      const good = ls.filter((l) =>
        ["独立应用", "概念掌握"].includes(status(l)),
      ).length;
      const read = ls.some((l) => study.learned(l) || status(l) === "已实践");
      const review = ls.some((l) => status(l) === "建议复习");
      el.classList.toggle("here", s === (here.stage || 1));
      el.setAttribute("aria-pressed", String(stage === s));
      el.querySelector("small").textContent = [
        s === (here.stage || 1) ? "当前位置" : "",
        good ? "掌握 " + good + " 节" : read ? "已探索" : "",
        review ? "建议复习" : "",
      ]
        .filter(Boolean)
        .join(" · ");
    });
    const req = (before[id] ?? selected.pre)
      ?.split(" ")
      .filter(Boolean)
      .map((k) => btn("go:" + k, esc(find(k).title), "link"))
      .join("、");
    const prev = pane.querySelector(".landTree")?.scrollTop || 0;
    pane.innerHTML = `<div class="landHeading">${relic(stage - 1)}<div><small>${names[stage - 1]}</small><h2>${stages[stage - 1]}</h2></div></div>
   <div class="chosenLesson" aria-live="polite"><b>${esc(selected.title)}</b><p>建议先读　${req || "可以直接开始"}</p>${btn("go:" + id, (here === selected ? "继续学习" : "进入课程") + I("arrow", 17), "primary")}</div>
   <div class="landTree">${items.map((l, i) => `${items[i - 1]?.chapter !== l.chapter ? `<h3>${chapters[l.chapter].title}</h3>` : ""}<button data-node="${l.id}" aria-pressed="${selected === l}"><span>${esc(l.title)}</span><small class="${status(l) === "建议复习" ? "amber" : ""}">${[l === here ? "当前" : "", study.learned(l) ? "已学习" : "", status(l)].filter(Boolean).join(" · ")}</small></button>`).join("")}</div>`;
    const tree = pane.querySelector(".landTree"),
      node = tree.querySelector("[aria-pressed=true]");
    tree.scrollTop = focus ? prev : 0;
    if (node) {
      if (focus) node.focus({ preventScroll: true });
      let dy =
        node.getBoundingClientRect().top - tree.getBoundingClientRect().top;
      if (dy < 0 || dy + node.offsetHeight > tree.clientHeight)
        tree.scrollTop += dy - tree.clientHeight / 2;
    }
  }
  show(selected.id);
  pane.addEventListener("evidencechange", () => show(selected.id));
  pane.onclick = (e) => {
    const k = e.target.closest("[data-node]")?.dataset.node;
    if (k) {
      show(k, true);
      if (innerWidth < 901) pane.scrollIntoView({ block: "start" });
    }
  };
  let zoom = 1,
    x = 0,
    y = 0,
    drag;
  const clamp = (n, a) => Math.max(-a, Math.min(n, a));
  function update() {
    x = clamp(x, ((zoom - 1) * view.clientWidth) / 2);
    y = clamp(y, ((zoom - 1) * view.clientHeight) / 2);
    view.querySelector(".terrain").style.transform =
      `translate(${x}px,${y}px) scale(${zoom})`;
    view.style.setProperty("--inverse", 1 / zoom);
    view.parentNode.querySelector("[data-zoom=reset]").textContent =
      Math.round(100 * zoom) + "%";
    view.dataset.zoomed = String(zoom > 1);
  }
  function scale(op) {
    zoom =
      op === "reset"
        ? 1
        : Math.max(1, Math.min(3, zoom + (op === "in" ? 0.5 : -0.5)));
    update();
  }
  view.parentNode.querySelector(".mapTools").onclick = (e) => {
    if (e.target.dataset.zoom) scale(e.target.dataset.zoom);
  };
  view.onkeydown = (e) => {
    const d = {
      ArrowLeft: [48, 0],
      ArrowRight: [-48, 0],
      ArrowUp: [0, 48],
      ArrowDown: [0, -48],
    }[e.key];
    if (d && zoom > 1) {
      x += d[0];
      y += d[1];
      update();
    } else if (["+", "=", "-", "0"].includes(e.key))
      scale(e.key === "0" ? "reset" : e.key === "-" ? "out" : "in");
    else return;
    e.preventDefault();
  };
  const observer = new ResizeObserver(() => {
    if (view.isConnected) update();
    else observer.disconnect();
  });
  observer.observe(view);
  view.onpointerdown = (e) => {
    if (e.button || zoom <= 1 || !e.isPrimary) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, px: x, py: y };
  };
  view.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    drag.moved = true;
    view.setPointerCapture(e.pointerId);
    view.classList.add("dragging");
    x = drag.px + dx;
    y = drag.py + dy;
    update();
  };
  view.onpointerup =
    view.onpointercancel =
    view.onpointerleave =
      () => {
        drag = null;
        view.classList.remove("dragging");
      };
  view.onclick = (e) => {
    const s = Number(e.target.closest("[data-area]")?.dataset.area);
    if (!s) return;
    show((here.stage === s ? here : lessons.find((l) => l.stage === s)).id);
    if (innerWidth < 901) pane.scrollIntoView({ block: "start" });
  };
}
