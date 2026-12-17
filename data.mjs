import { readFileSync } from "node:fs";
import { program } from "./program.mjs";
import { holes } from "./drills.mjs";
const read = (p) => readFileSync(p, "utf8").trim();
const rows = (p) => read("course/" + p + ".txt").split(/\r?\n/);
const parse = (line) =>
  line
    .split(/(?<!\|)\|(?!\|)/)
    .map((s) => s.replaceAll("~", "\n").replaceAll("¦", "|"));
import { library } from "./books.mjs";
const algorithms = [];
function formatJava(s) {
  let text = "",
    depth = 0,
    par = 0,
    quote = "",
    line = "";
  const flush = () => {
    if (line.trim()) text += "    ".repeat(depth) + line.trim() + "\n";
    line = "";
  };
  for (let c of s) {
    if (quote) {
      line += c;
      if (c === quote) quote = "";
      continue;
    }
    if (c == '"' || c == "'") quote = c;
    if (c == "(") par++;
    if (c == ")") par--;
    if (c == "{") {
      line += " {";
      flush();
      depth++;
    } else if (c == "}") {
      flush();
      depth--;
      line = "}";
      flush();
    } else {
      line += c;
      if (c == ";" && par === 0) flush();
    }
  }
  flush();
  return text.trim();
}
const qa = rows("oral");
const modules = [],
  all = [],
  alg = rows("algorithm").map(parse);
let mod,
  k = 0;
function add() {
  if (!mod) return;
  all.push(...mod.list);
}
function problems() {
  while (k < alg.length) {
    let [name, topic, goal, sample, edge, h1, h2, cost, solution] = alg[k++];
    const [no, ...parts] = name.split(" "),
      slug = parts.pop(),
      title = parts.join(" ");
    const answer = formatJava(solution);
    const starter =
      no == "155"
        ? "// 设计 push、pop、top、getMin"
        : no == "146"
          ? "// 实现 init、get 和 put"
          : solution.match(/[^{};]*?\bsolve\([^{]+/)[0].trim() +
            " {\n    // 独立实现\n}";
    algorithms.push({
      id: "a" + no,
      title,
      no,
      topic,
      slug,
      goal,
      sample,
      edge,
      h1,
      h2,
      cost,
      answer,
      starter,
      error:
        "用「" + edge + "」检查实现。若结果不符，找出第一次偏离手推的变量。",
      self: "合上解法，能独立实现、解释复杂度并跑过边界吗？",
      task: "在空文件手写方法并构造调用。先写朴素解，再用上述输入和边界比较。",
    });
  }
  all.push(...algorithms);
}
for (const line of ["backend", "python", "advanced"].flatMap(rows)) {
  if (line.startsWith("#")) {
    add();
    let [id, ...name] = line.slice(1).split(" ");
    mod = {
      num: +id,
      name: name.join(" "),
      list: [],
      qa: qa[id - 1].split("|").map((x) => x.split("/")),
    };
    modules.push(mod);
  } else {
    let a = parse(line);
    if (a.length != 9 || a.some((x) => !x)) throw Error(line + " " + a.length);
    let [title, goal, starter, task, h1, h2, answer, error, self] = a;
    const id = mod.num + "-" + (1 + mod.list.length);
    if (id == "1-1") starter = read("repair/Main.java");
    mod.list.push({
      id,
      m: mod.num,
      title,
      goal,
      starter,
      task,
      h1,
      h2,
      answer,
      error,
      self,
    });
  }
}
add();
problems();
const trace = rows("traces");
all
  .filter((x) => x.no)
  .forEach((l, i) => {
    l.starter = program(l, i);
    l.solution = program(l, i, true);
    [l.trace, l.error] = parse(trace[i]);
    if (!l.trace || !l.error) throw Error(l.no);
  });
all.forEach((l) => (l.drill = holes[l.id]?.[0]));
rows("guides").forEach((r, i) => {
  const [name, guide, gate, reference] = parse(r);
  Object.assign(modules[i], { guide, gate, reference });
});
if (
  k != 75 ||
  modules.length != 16 ||
  new Set(all.map((x) => x.id)).size != all.length
)
  throw Error("课程序号");
export { all, modules };
export const data = {
  ...library,
  algorithms,
  modules,
  exams: rows("exams").map(parse),
};
