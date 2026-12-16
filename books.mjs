import { readFileSync } from "node:fs";
import { version, delta } from "./workshop.mjs";
const lines = (f) =>
  readFileSync("course/" + f, "utf8")
    .trim()
    .split(/\r?\n/);
const split = (x, n) => {
  const a = x.split(/(?<!\|)\|(?!\|)/).map((s) => s.replaceAll("¦", "|"));
  if (a.length !== n || a.some((v) => !v.trim())) throw Error(x);
  return a;
};
const newline = (s) => s.replaceAll("~", "\n");
const trace = (s) =>
  s.split("；").map((x) => {
    const i = x.indexOf("：");
    if (i < 1) throw Error(x);
    return [x.slice(0, i), x.slice(i + 1)];
  });
const chapters = [],
  lessons = [];
for (const row of [
  "java",
  "backend",
  "ai",
  "agent",
  "systems",
  "review",
].flatMap((f) => lines(f + ".book"))) {
  if (row.startsWith("#")) {
    chapters.push({ stage: +row[1], title: row.slice(3), ids: [] });
    continue;
  }
  const [
    id,
    title,
    scenario,
    theory,
    lang,
    code,
    out,
    explain,
    steps,
    error,
    exercise,
    solution,
    summary,
  ] = split(row, 13);
  const c = chapters.at(-1);
  c.ids.push(id);
  lessons.push({
    id,
    chapter: chapters.length - 1,
    stage: c.stage,
    title,
    scenario,
    theory,
    lang,
    code: newline(code),
    out: newline(out),
    explain,
    steps: trace(steps),
    error,
    exercise,
    solution,
    summary,
  });
}
for (const row of lines("cases.txt")) {
  const [id, heading, detail] = split(row, 3);
  const lesson = lessons.find((l) => l.id === id);
  if (!lesson || lesson.detail) throw Error(id);
  Object.assign(lesson, { heading, detail });
}
if (lessons.some((l) => !l.detail)) throw Error("缺少案例");
for (const row of lines("frames.txt")) {
  const [id, ...frames] = row.split("|");
  const l = lessons.find((x) => x.id === id);
  if (!l || frames.length !== l.steps.length) throw Error(id);
  l.frames = frames;
}
const topics = lines("topics.txt").map((row, i) => {
  const [title, nos, concept, analysis, input, steps, error] = split(row, 7);
  return {
    id: "t" + i,
    title,
    nos: nos === "warm" ? [] : nos.split(" "),
    concept,
    analysis,
    input,
    steps: trace(steps),
    error,
  };
});
const workshop = lines("workshop.txt").map((row, i) => {
  const [stage, title, pre, intro, tasks, cmd, out, error, flow] = split(
    row,
    row.split("|").length === 9 ? 9 : 8,
  );
  const n = i + 1,
    snapshot = version(n),
    prereqs = pre.split(" ");
  if (!prereqs.every((p) => lessons.some((l) => l.id === p))) throw Error(pre);
  return {
    id: "w" + n,
    stage: +stage,
    title,
    prereqs,
    intro,
    tasks: tasks.split("^"),
    cmd: newline(cmd),
    out,
    error,
    flow,
    files: delta(n).map((p) => [p, snapshot[p]]),
  };
});
export const library = { chapters, lessons, topics, workshop };
