import { all, modules } from "./data.mjs";
import { readFileSync } from "node:fs";
import { holes, blank } from "./drills.mjs";
import assert from "node:assert/strict";
for (let m of modules) assert(m.guide && m.gate && m.reference);
for (let [id, h] of Object.entries(holes)) {
  const s = readFileSync("repair/" + h[0], "utf8");
  assert.equal(all.find((l) => l.id == id)?.drill, h[0], id);
  assert.notEqual(blank(s, h), s);
}
console.log("PASS", Object.keys(holes).length, "drill patches");
