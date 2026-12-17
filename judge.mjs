import { readFileSync } from "node:fs";
const read = (file) =>
  readFileSync("course/" + file + ".txt", "utf8")
    .trim()
    .split(/\r?\n/);
const visible = read("samples");
const ids = read("algorithm").map((row) => row.split(" ")[0]);
const hidden = new Map(
  read("hidden").map((row) => [
    row.split(" ")[0],
    row.slice(row.indexOf(" ") + 1),
  ]),
);
if (
  ids.length !== visible.length ||
  ids.length !== hidden.size ||
  ids.some((id) => !hidden.get(id))
)
  throw Error("算法测试不完整");

function check(test, label) {
  const i = test.lastIndexOf(";") + 1;
  return `{var s=new Solution();${test.slice(0, i)}
    if(!(${test.slice(i)}))throw new AssertionError("${label}未通过");}`;
}
// Only executed inside the same resource-limited container as the textbook.
export function judge(no, source) {
  const i = ids.indexOf(String(no));
  if (i < 0 || !source.trim()) return null;
  const template = source.lastIndexOf("public static void main(String[] args)");
  const end = template < 0 ? source.lastIndexOf("}") : template;
  if (end < 0) return null;
  return (
    source.slice(0, end) +
    `
    public static void main(String[] args) {
      ${check(visible[i], "公开样例")}
      System.out.println("公开样例通过");
      ${check(hidden.get(ids[i]), "隐藏边界")}
      System.out.println("隐藏边界通过");
    }
}`
  );
}
export function acm(source, stdin) {
  if (typeof stdin !== "string" || stdin.length > 8000) return null;
  const header =
    /public\s+static\s+void\s+main\s*\(\s*String\s*\[\s*\]\s*\w+\s*\)\s*(?:throws\s+[\w.]+\s*)?\{/;
  if (!header.test(source)) return null;
  const bytes = Buffer.from(stdin, "utf8").toString("base64");
  return source.replace(
    header,
    (h) =>
      h +
      `System.setIn(new java.io.ByteArrayInputStream(java.util.Base64.getDecoder().decode("${bytes}")));`,
  );
}
