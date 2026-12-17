import { judge, acm } from "./judge.mjs";
import { all } from "./data.mjs";
import { writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
const cwd = "D:/codex/temp/repair-verify";
mkdirSync(cwd, { recursive: true });
for (const solved of [false, true, "boundary"]) {
  let src = "import java.util.*;\n",
    calls = "";
  all
    .filter((x) => x.no)
    .forEach((l, i) => {
      let name = "S" + l.no;
      src +=
        (solved === "boundary"
          ? judge(l.no, l.solution)
          : solved
            ? l.solution
            : l.starter
        )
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
  console.log(
    "PASS",
    solved === "boundary"
      ? "75 boundary checks"
      : solved
        ? "answers & execution"
        : "starters",
  );
}
const src = acm(
  "class Main {public static void main(String[] args)throws Exception {System.out.println(new java.util.Scanner(System.in).nextLine());}}",
  "多组 123\n",
);
writeFileSync(cwd + "/Acm.java", src);
if (
  execFileSync("java", ["-Dfile.encoding=UTF-8", "Acm.java"], {
    cwd,
    encoding: "utf8",
  }).trim() !== "多组 123"
)
  throw Error("ACM");
console.log("PASS ACM stdin");
