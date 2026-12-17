import { data } from "./data.mjs";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
import assert from "node:assert/strict";
const docker = (args, input) =>
  execFileSync("docker", args, {
    input,
    encoding: "utf8",
    stdio: ["pipe", "pipe", "pipe"],
  })
    .trim()
    .replaceAll("\r", "");
async function isolated(image, args, fn) {
  const name = "lesson-" + randomUUID();
  const id = docker([
    "run",
    "--pull=never",
    "-d",
    "--rm",
    "--network",
    "none",
    "--name",
    name,
    ...args,
    image,
  ]);
  if (!/^[0-9a-f]{64}$/.test(id)) throw Error(id);
  try {
    await fn((args, input) => docker(["exec", "-i", id, ...args], input));
  } finally {
    docker(["stop", id]);
  }
}
await isolated(
  "mysql:8.4",
  [
    "--tmpfs",
    "/var/lib/mysql",
    "-e",
    "MYSQL_ALLOW_EMPTY_PASSWORD=yes",
    "-e",
    "MYSQL_DATABASE=lesson",
  ],
  async (exec) => {
    const sql = (s) =>
      exec(
        [
          "mysql",
          "-uroot",
          "--default-character-set=utf8mb4",
          "-N",
          "-B",
          "lesson",
        ],
        s,
      );
    for (let i = 0; i < 80; i++) {
      try {
        if (
          sql("SELECT 1;") === "1" &&
          exec(["cat", "/proc/1/comm"]) === "mysqld"
        )
          break;
      } catch {}
      await wait(500);
    }
    for (const l of data.lessons.filter((l) =>
      ["MySQL", "SQL"].includes(l.lang),
    )) {
      const result = sql(l.code).replaceAll("\t", "  ");
      assert.equal(
        result
          .split("\n")
          .slice(l.lang === "SQL" ? 0 : -1)
          .join("\n"),
        l.lang === "SQL" ? l.out : "1",
        l.id,
      );
      console.log("PASS MySQL", l.id);
    }
    sql(data.workshop[3].files.find(([p]) => p.endsWith("schema.sql"))[1]);
    assert.equal(sql(data.workshop[3].cmd), "A\t1\nB\t1\nC\t0");
    console.log("PASS workshop schema & count");
    const plan = sql(
      data.workshop[22].files.find(([p]) => p === "load.sql")[1],
    );
    assert(plan.includes("idx_owner_state") && plan.includes("actual time"));
    assert(
      sql(data.lessons.find((l) => l.id === "plan").snippet.source).includes(
        "actual time",
      ),
    );
    console.log("PASS MySQL explain analyze");
  },
);
await isolated("redis:7-alpine", [], async (exec) => {
  const l = data.lessons.find((x) => x.lang === "Redis");
  const res = exec(["redis-cli", "--raw"], l.code + "\n");
  assert.equal(res, "OK\nJava\n1");
  assert.equal(exec(["redis-cli", "--json", "GET", "learn:book:7"]), "null");
  const examples = data.lessons.find((l) => l.id === "redisTypes").snippet
    .source;
  assert.equal(exec(["redis-cli", "--raw"], examples + "\n"), "2\n2\n1\nOPEN");
  console.log("PASS Redis set, get, delete, miss, set and hash types");
});
