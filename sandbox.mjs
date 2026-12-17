import { judge, acm } from "./judge.mjs";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
const db = `import sqlite3,sys
c=sqlite3.connect(':memory:', isolation_level=None)
c.executescript("""CREATE TABLE students(id INTEGER PRIMARY KEY,name TEXT);
CREATE TABLE scores(sid INTEGER,course TEXT,points INTEGER);
INSERT INTO students VALUES(1,'林'),(2,'周'),(3,'许');
INSERT INTO scores VALUES(1,'Java',90),(1,'SQL',80),(2,'Java',65);
PRAGMA foreign_keys=ON;""")
q=''
for char in sys.stdin.read()+'\\n;':
 q+=char
 if char==';' and sqlite3.complete_statement(q):
  r=c.execute(q)
  if r.description:
   print('  '.join(d[0] for d in r.description))
   for row in r.fetchmany(101):
    print('  '.join('NULL' if x is None else str(x) for x in row))
  elif r.rowcount>=0:print('影响行数',r.rowcount)
  q=''
if c.in_transaction:print('本次连接结束，未提交的改动将被撤销')
`;
const java = `import java.util.*;import java.time.*;import java.net.*;import java.util.concurrent.*;import java.util.concurrent.atomic.*;
class Demo { public static void main(String[] args) throws Exception {
`;
let running = false;
async function execute(req, res, send) {
  if (
    req.method !== "POST" ||
    req.headers.origin !== "http://127.0.0.1:4317" ||
    req.headers["content-type"] !== "application/json"
  )
    return send("Forbidden", undefined, 403);
  let body = "";
  req.setEncoding("utf8");
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 65000) return send("Size", undefined, 413);
  }
  let { lang, code, problem, stdin } = JSON.parse(body);
  const respond = (ok, output) =>
    send(JSON.stringify({ ok, output }), "application/json");
  if (
    !["Java", "Python", "SQL", "Solution", "ACM"].includes(lang) ||
    typeof code !== "string" ||
    code.length > 24000
  )
    return respond(false, "仅接受最多 24000 字符的 Java、Python 或 SQL");
  if (lang === "Solution") code = judge(problem, code);
  if (lang === "ACM") code = acm(code, stdin);
  if (!code)
    return respond(
      false,
      "请保留原始类、方法签名和 main 入口，标准输入限 8000 字符。",
    );
  const jvm = ["Java", "Solution", "ACM"].includes(lang);
  if (running) return respond(false, "上一段代码仍在执行，稍后再试。");
  running = true;
  const id = "reader-" + randomUUID();
  const args = [
    "run",
    "--pull=never",
    "--rm",
    "-i",
    "--name",
    id,
    "--network=none",
    "--read-only",
    "--tmpfs",
    "/tmp:rw,nosuid,nodev,noexec,size=32m,mode=1777",
    "-w",
    "/tmp",
    "--user",
    "65534:65534",
    "--cap-drop=ALL",
    "--security-opt=no-new-privileges",
    "--memory=320m",
    "--memory-swap=320m",
    "--pids-limit=72",
    "--cpus=1",
    "--ulimit",
    "cpu=8:9",
    "--ulimit",
    "nofile=128:128",
    "--log-driver=none",
  ];
  if (jvm)
    args.push(
      "eclipse-temurin:17-jdk",
      "sh",
      "-c",
      "cat > Demo.java && java -Xmx130m -XX:ActiveProcessorCount=2 -Dfile.encoding=UTF-8 Demo.java",
    );
  else
    args.push(
      "python:3.12-slim",
      "python",
      "-IBu",
      ...(lang === "SQL" ? ["-c", db] : ["-"]),
    );
  let result = await new Promise((resolve) => {
    let output = "",
      reason = "";
    const p = spawn("docker", args, { windowsHide: true });
    function stop(msg) {
      if (reason) return;
      reason = msg;
      const kill = spawn("docker", ["rm", "-f", id], {
        windowsHide: true,
        stdio: "ignore",
      });
      kill.on("error", () => {});
      p.kill();
    }
    const timeout = setTimeout(
      () => stop("运行超时，请缩短循环或减少等待。"),
      13500,
    );
    for (let pipe of [p.stdout, p.stderr]) {
      pipe.setEncoding("utf8");
      pipe.on("data", (chunk) => {
        output += chunk;
        if (output.length > 14000) stop("输出过长，请减少打印。");
      });
    }
    p.stdin.on("error", () => {});
    p.on("error", () => {
      reason = "找不到 Docker Desktop，代码已保存在浏览器中。";
    });
    p.on("close", (status) => {
      clearTimeout(timeout);
      if (
        status === 125 ||
        (/docker daemon|docker API|dockerDesktopLinuxEngine/i.test(output) &&
          status !== 0)
      )
        reason =
          "请启动 Docker Desktop，并确认已准备好课程镜像。不会切换到宿主机运行。";
      if (jvm && status !== 0)
        output = output.replace(
          /Demo.java:(\d+)/g,
          (_, n) =>
            "编辑区第 " + Math.max(1, n - (lang === "Java" ? 2 : 0)) + " 行",
        );
      if (
        lang === "Solution" &&
        !reason &&
        status === 0 &&
        !output.trim().endsWith("隐藏边界通过")
      )
        reason = "程序提前退出，未完成边界检查。";
      resolve([
        !reason && status === 0,
        reason || output.trim() || "执行结束，没有输出。",
      ]);
    });
    p.stdin.end(lang === "Java" ? java + code + "\n}}\n" : code);
  });
  running = false;
  return respond(...result);
}
export { execute };
