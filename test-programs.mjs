import { program } from "./program.mjs";
import { all } from "./data.mjs";
import { writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
const cwd = "D:/codex/temp/repair-verify";
mkdirSync(cwd, { recursive: true });
for (const solved of [false, true]) {
  let src = "import java.util.*;\n",
    calls = "";
  all
    .filter((x) => x.no)
    .forEach((l, i) => {
      let name = "S" + l.no;
      src +=
        (solved ? l.solution : l.starter)
          .replace("import java.util.*;", "")
          .replaceAll("Solution", name) + "\n";
      calls += name + ".main(args);";
    });
  writeFileSync(
    cwd + "/Practice.java",
    src +
      "class Practice{public static void main(String[] args){" +
      calls +
      "}}",
  );
  execFileSync("javac", ["-encoding", "UTF-8", "Practice.java"], { cwd });
  if (solved) execFileSync("java", ["Practice"], { cwd });
  console.log("PASS", solved ? "answers & execution" : "starters");
}
