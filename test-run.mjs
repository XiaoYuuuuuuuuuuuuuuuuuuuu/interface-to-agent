import { data } from "./data.mjs";
import { tasks } from "./web/practice.js";
import assert from "node:assert/strict";
async function run(lang, code) {
  const r = await fetch("http://127.0.0.1:4317/run", {
    method: "POST",
    headers: {
      origin: "http://127.0.0.1:4317",
      "content-type": "application/json",
    },
    body: JSON.stringify({ lang, code }),
  });
  return r.json();
}
let failed = 0;
for (let l of data.lessons) {
  if (["Java", "Python", "SQL", "MySQL"].includes(l.lang)) {
    const r = await run(l.lang === "MySQL" ? "SQL" : l.lang, l.code);
    if (
      !r.ok ||
      (["Java", "Python"].includes(l.lang)
        ? r.output !== l.out
        : !r.output.endsWith(l.lang === "MySQL" ? "1" : l.out))
    ) {
      console.log(l.id, r);
      failed++;
    }
  }
  const t = tasks[l.id];
  if (t) {
    let r = await run(t[2], t[3] + t[6] + t[5]);
    if (!r.ok || r.output !== t[7]) {
      console.log(l.id, r);
      failed++;
    }
  }
}
assert.equal((await run("Java", "int a=;")).ok, false);
assert.equal((await run("SQL", "select * from missing")).ok, false);
assert.equal((await run("Python", "print(1/0)")).ok, false);
assert.equal(failed, 0);
console.log(
  "PASS all runnable examples and " + Object.keys(tasks).length + " challenges",
);
