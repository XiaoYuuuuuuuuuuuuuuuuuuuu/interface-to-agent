import { all, data } from "./data.mjs";
import { blank, holes } from "./drills.mjs";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
const [id, out = "work/" + id] = process.argv.slice(2),
  l = all.find((x) => x.id === id);
if (!l) throw Error("找不到该课");
if (l.no || l.id == "1-1") {
  mkdirSync(out, { recursive: true });
  writeFileSync(out + (l.no ? "/Solution.java" : "/Main.java"), l.starter, {
    flag: "wx",
  });
} else {
  if (!l.drill) throw Error("本节请按课程中的文件起步");
  const level = l.m < 6 ? 1 : l.m < 10 ? 2 : l.m < 13 ? 3 : 4;
  execFileSync(process.execPath, ["stage.mjs", String(level), "end", out]);
  const path = out + "/" + l.drill;
  let src = blank(readFileSync(path, "utf8"), holes[id]);
  if (id === "5-6")
    src = src.replace(
      "<if test='device != null'>and device=#{device}</if>",
      "",
    );
  writeFileSync(path, src);
  console.log("打开 " + path + "。此副本有意留空，请只在本机使用模拟数据。");
}
