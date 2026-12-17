import { all, modules, data } from "./data.mjs";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
const dir = "D:/codex/temp/repair-verify";
mkdirSync(dir, { recursive: true });
const run = (exe, ...args) =>
  execFileSync(exe, args, { cwd: dir, encoding: "utf8" });
const alg = all.filter((x) => x.no);
assert(alg.every((x) => x.trace && x.error && x.solution && x.starter));
assert.equal(alg.length, 75);
assert.equal(data.exams.length, 13);
for (const m of modules) {
  assert(m.qa.length === 3 && m.qa.every((q) => q.length === 3));
  assert(m.list.length);
}
for (const x of data.exams) assert(x.length == 5 && modules[+x[4] - 1]);
const tests = readFileSync("course/samples.txt", "utf8").trim().split(/\r?\n/);
assert.equal(tests.length, alg.length);
let java =
  "import java.util.*; class Verify { static class ListNode{ int val; ListNode next; ListNode(int x){val=x;} } static class TreeNode{int val;TreeNode left,right;} static TreeNode t(int x,TreeNode... a){var n=new TreeNode();n.val=x;if(a.length>0){n.left=a[0];n.right=a[1];}return n;} static ListNode chain(int... a){ListNode n=null;for(int i=a.length-1;i>=0;i--){var t=new ListNode(a[i]);t.next=n;n=t;}return n;}";
for (const x of alg) java += "\nstatic class A" + x.no + "{" + x.answer + "}";
java += "\n public static void main(String[] args){";
alg.forEach(({ no }, i) => {
  let line = tests[i],
    p = line.lastIndexOf(";") + 1;
  java +=
    "\n{var s=new A" +
    no +
    "();" +
    line.slice(0, p) +
    "assert " +
    line.slice(p) +
    ' : "' +
    no +
    '";}';
});
writeFileSync(dir + "/Verify.java", java + "}}");
writeFileSync(
  dir + "/Main.java",
  all[0].starter.replace("// 在这里写下你的代码", all[0].answer),
);
run("javac", "-encoding", "UTF-8", "Main.java", "Verify.java");
assert.equal(run("java", "Main").trim().split(/\s+/).join(","), "2,0,0,2");
run("java", "-ea", "Verify");
console.log(
  "PASS",
  all.length,
  "units",
  alg.length,
  "Java reference samples",
  data.exams.length,
  "exam links",
  modules.length * 3,
  "oral questions",
);
