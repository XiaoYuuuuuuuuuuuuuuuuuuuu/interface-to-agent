import { data } from "./data.mjs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { version } from "./workshop.mjs";

const { lessons, chapters, algorithms, topics, modules, workshop } = data;
assert.equal(new Set(lessons.map((l) => l.id)).size, lessons.length);
assert.deepEqual(
  chapters.flatMap((c) => c.ids),
  lessons.map((l) => l.id),
);
assert.deepEqual(
  topics.flatMap((t) => t.nos).sort(),
  algorithms.map((a) => a.no).sort(),
);
assert(!modules.some((m) => m.list.some((l) => l.no)));
assert.equal(workshop.length, 24);
assert.deepEqual(
  [0, 1, 2, 3, 4].map((s) => lessons.filter((l) => l.stage === s).length),
  [2, 56, 22, 14, 35],
);
for (const l of lessons) {
  assert(l.depth && chapters[l.chapter].goal, l.id);
  if (l.quiz) {
    assert(l.variation.question !== l.exercise && l.variation.answer, l.id);
    assert(l.quiz[1] !== l.quiz[2], l.id);
  }
  if (l.review)
    assert(
      workshop.find((w) => w.id === l.review.project)?.reviews.includes(l.id),
      l.id,
    );
}
assert(
  workshop.every(
    (w) => w.fieldwork && lessons.some((l) => l.id === w.fieldwork.id),
  ),
);
for (const x of [...lessons, ...topics])
  assert(
    x.steps.length >= 3 &&
      x.steps.every((s) => s.length === 2 && s.every(Boolean)),
    x.title,
  );
for (const [p, body] of Object.entries(version(24)))
  if (!p.endsWith("Memory.java"))
    assert.equal(
      body.trim(),
      readFileSync("repair/" + p, "utf8")
        .replaceAll("\r", "")
        .trim(),
      p,
    );
const cwd = "D:/codex/temp/reader-samples";
mkdirSync(cwd, { recursive: true });
const run = (cmd, ...args) =>
  execFileSync(cmd, args, {
    cwd,
    env: { ...process.env, PYTHONUTF8: "1" },
    encoding: "utf8",
  })
    .trim()
    .replaceAll("\r", "");
const python =
  process.env.BOOK_PY || "D:/codex/temp/repair-env/Scripts/python.exe";
const js = lessons.filter((l) => l.lang === "Java");
const write = (p, s) => writeFileSync(cwd + "/" + p, s);
write(
  "Cases.java",
  `import java.util.*;import java.time.*;import java.net.*;import java.util.concurrent.*;import java.util.concurrent.atomic.*;
class Cases{
${js.map((l) => `static void c${l.id}()throws Exception{\n${l.code}\n}`).join("\n")}
public static void main(String[] args)throws Exception{
${js.map((l) => `c${l.id}();System.out.println("~~~~");`).join("\n")}
}}`,
);
run("javac", "-encoding", "UTF-8", "Cases.java");
const outs = run("java", "-Dfile.encoding=UTF-8", "Cases").split("~~~~");
js.forEach((l, i) => assert.equal(outs[i].trim(), l.out, l.id));
for (const l of lessons) {
  if (["Python", "Graph", "FastAPI"].includes(l.lang)) {
    let tail =
      l.lang === "FastAPI"
        ? `
from fastapi.testclient import TestClient
client=TestClient(app)
for body,expect in [({"q":"Java","limit":1},["Java"]),({"q":"Z"},[]),({"q":""},None)]:
 r=client.post("/find",json=body)
 assert r.status_code==(422 if expect is None else 200)
 if expect is not None: assert r.json()==expect
`
        : "";
    write("demo.py", l.code + tail);
    assert.equal(run(python, "demo.py"), tail ? "" : l.out, l.id);
  }
  if (["SQL", "MySQL"].includes(l.lang)) {
    write("demo.sql", l.code);
    const o = run(
      python,
      "-c",
      `import sqlite3
db=sqlite3.connect(":memory:",isolation_level=None)
for statement in open('demo.sql',encoding='utf8').read().split(';'):
 if statement.strip(): cursor=db.execute(statement)
for row in cursor:print(*row,sep='  ')`,
    );
    assert.equal(o, l.lang == "SQL" ? l.out : "1", l.id);
  }
}
console.log(
  "PASS",
  lessons.length,
  "lesson structures, Java, Python, FastAPI, Graph, SQL results, all topic links, final workshop snapshot",
);

assert(
  lessons.every(
    (l) =>
      l.detail &&
      l.heading &&
      (l.id === "text" || l.frames?.length === l.steps.length),
  ),
);
