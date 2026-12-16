import {
  existsSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  readdirSync,
} from "node:fs";
import { dirname } from "node:path";
const [id, mode = "start", out = "lab-" + id + "-" + mode] =
  process.argv.slice(2);
if (!/^[1234]$/.test(id) || !["start", "end"].includes(mode) || existsSync(out))
  throw Error("请指定阶段 1–4、start 或 end，并使用新目录");
const s = +id - (mode === "start" ? 1 : 0);
function copy(dir = "") {
  for (let item of readdirSync("repair/" + dir, { withFileTypes: true })) {
    const f = dir + item.name;
    if (
      (!s && f !== "Main.java") ||
      (item.name.startsWith(".") && f !== ".env.example") ||
      ["target", "data", "__pycache__", "node_modules", "venv"].includes(
        item.name,
      ) ||
      (f === "Main.java" && s)
    )
      continue;
    if (
      (s < 2 && f === "ai") ||
      (s < 3 && (/ai\/(flow.py|graph.txt)/.test(f) || f === "faults.mjs")) ||
      (s < 4 &&
        /(Dockerfile|yaml|env.example|bench.mjs|Race.java|load.sql)/.test(f))
    )
      continue;
    if (item.isDirectory()) {
      copy(f + "/");
      continue;
    }
    if (
      !/\.(py|java|sql|json|properties|xml|txt|http|yaml|mjs|example)$|Dockerfile$/.test(
        f,
      )
    )
      continue;
    let v = readFileSync("repair/" + f, "utf8");
    if (/\.(java|py)$/.test(f))
      v = v.replace(
        /(\/\/|#) stage(\d)([\s\S]*?)(?=(?:\/\/|#) (?:stage|end))/g,
        (x, _, n, t) => (+n > s ? "" : t),
      );
    if (f === "demo.http" && s < 3)
      v = v.split("###\nPOST {{host}}/" + (s === 1 ? "ask" : "agent"))[0];
    if (f === "smoke.mjs")
      v = v
        .replace("[2]||4", "[2]||" + s)
        .split(s == 1 ? "if(level>=2)" : s == 2 ? "if(level>=3)" : "###")[0];
    mkdirSync(dirname(out + "/" + f), { recursive: true });
    writeFileSync(out + "/" + f, v);
  }
}
copy();
console.log(out);
