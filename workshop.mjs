import { readFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
export const pathJava = "src/main/java/lab/App.java",
  pathTest = "src/test/java/lab/AppTest.java";
const read = (f) =>
  readFileSync(new URL("./repair/" + f, import.meta.url), "utf8")
    .replaceAll("\r", "")
    .trim();
const java = read(pathJava),
  python = read("ai/app.py");
const between = (s, a, b) => {
  const i = s.indexOf(a),
    j = s.indexOf(b, i + 1);
  if (i < 0 || j < 0) throw Error(a + " → " + b);
  return s.slice(i, j);
};
const memory = `package lab;
import java.util.*;
class Memory {
    enum State { OPEN, CLOSED }
    record Row(long id,long owner,String device,State state) {}
    private final Map<Long,Row> data = new LinkedHashMap<>();
    private long next;
    Row create(long owner,String device){
        Row row = new Row(++next,owner,device,State.OPEN);
        data.put(row.id(),row);
        return row;
    }
    Row get(long owner,long id){
        Row row=data.get(id);
        if(row==null || row.owner()!=owner) throw new NoSuchElementException();
        return row;
    }
    void close(long owner,long id){
        Row row=get(owner,id);
        if(row.state()==State.CLOSED) throw new IllegalStateException();
        data.put(id,new Row(id,owner,row.device(),State.CLOSED));
    }
    public static void main(String[] args){
        Memory m=new Memory();
        var t=m.create(1,"E01");
        m.close(1,t.id());
        System.out.println(m.get(1,t.id()).state());
    }
}`;
const simpleFlow = `import re
from pydantic import BaseModel, ConfigDict
class Context(BaseModel):
    model_config=ConfigDict(extra='forbid')
    q:str
    device:str|None=None
    ticketId:int|None=None
def plan(x:Context):
    ids=re.findall(r'工单(\\d+)',x.q)
    devices=re.findall(r'E\\d{2}',x.q)
    if len(ids)==1 and int(ids[0])>0:
        return dict(tool='getTicketStatus',ticketId=int(ids[0]))
    if len(devices)==1:
        return dict(tool='manual',device=devices[0])
    return dict(tool='clarify')
def finish(info:dict):
    from app import answer, Query
    if 'state' in info: return dict(answer=info['state'],mode='fixture')
    return answer(Query(**info))`;
export function version(n) {
  const files = {};
  const add = (...paths) => {
    for (let p of paths) files[p] = read(p);
  };
  if (n < 2) return files;
  add("pom.xml", "src/main/resources/application.properties");
  const part = (min, a, b) => (n >= min ? between(java, a, b) : "");
  let src = between(java, "package lab;", "record Ticket");
  if (n >= 3) files["src/main/java/lab/Memory.java"] = memory;
  if (n >= 4) add("src/main/resources/schema.sql");
  if (n >= 5) {
    src +=
      between(java, "record Ticket", "    @Insert(") +
      part(
        6,
        '    @Insert("insert into ticket',
        '    @Select("select id,owner,device,state from ticket where id',
      ) +
      part(
        7,
        '    @Select("select id,owner,device,state from ticket where id',
        '    @Select("<script>',
      ) +
      part(8, '    @Select("<script>', "    @Update(") +
      part(9, "    @Update(", "\n}") +
      "\n" +
      between(java, "}\n\n@Service", "    Ticket get(") +
      part(7, "    Ticket get(", "    Ticket create(") +
      part(6, "    Ticket create(", "    @Transactional") +
      part(9, "    @Transactional", "    // Test-only") +
      part(11, "    // Test-only", "\n}") +
      "\n" +
      between(
        java,
        "}\n\n@RestController\nclass Api",
        '    @PostMapping("/tickets")',
      ) +
      part(
        6,
        '    @PostMapping("/tickets")',
        '    @GetMapping("/tickets/{id}")',
      ) +
      part(
        7,
        '    @GetMapping("/tickets/{id}")',
        '    @GetMapping("/tickets")',
      ) +
      part(
        8,
        '    @GetMapping("/tickets")',
        '    @PostMapping("/tickets/{id}/close")',
      ) +
      part(
        9,
        '    @PostMapping("/tickets/{id}/close")',
        '    @GetMapping("/manual/{device}")',
      ) +
      part(
        10,
        '    @GetMapping("/manual/{device}")',
        '    @GetMapping("/health")',
      );
  } else src += "@RestController\nclass Api {\n";
  src +=
    between(java, '    @GetMapping("/health")', "    // stage2") +
    part(15, "    // stage2", "    // stage3") +
    part(18, "    // stage3", "    // end") +
    java.slice(java.indexOf("}\n\n@RestControllerAdvice"));
  files[pathJava] = n >= 18 ? java : src;
  if (n >= 5) {
    const http = read("demo.http").split(/\n(?=###)/);
    files["demo.http"] = http
      .filter((_, i) => [0, 5, 6, 7, 8, 9, 6, 7, 10, 15, 18, 19][i] <= n)
      .join("\n");
  }
  if (n >= 11) {
    files[pathTest] =
      n < 21 ? read(pathTest).split("// stage4")[0] + "}" : read(pathTest);
    files["smoke.mjs"] = read("smoke.mjs")
      .replace("[2]||4", "[2]||" + (n < 15 ? 1 : n < 19 ? 2 : 3))
      .split(n < 15 ? "if(level>=2)" : n < 19 ? "if(level>=3)" : "###")[0];
  }
  if (n >= 12) {
    add("ai/requirements.txt", "ai/manuals.json");
    files["ai/app.py"] = python.split(
      n === 12
        ? "@app.post('/search')"
        : n === 13
          ? "def recall("
          : n < 17
            ? "# stage3"
            : "# end",
    )[0];
  }
  if (n >= 13)
    files["ai/test_ai.py"] =
      n === 13
        ? read("ai/test_ai.py")
            .split("def test_sources")[0]
            .replace("Query,generate,recall", "Query")
        : n < 20
          ? read("ai/test_ai.py").split("# stage3")[0]
          : read("ai/test_ai.py");
  if (n >= 14) add("ai/mock.py");
  if (n >= 16) add("ai/evaluate.py", "ai/dev.json", "ai/sealed.json");
  if (n >= 17) files["ai/flow.py"] = n < 19 ? simpleFlow : read("ai/flow.py");
  if (n >= 19) add("ai/graph.txt");
  if (n >= 20) add("faults.mjs", "ai/live.py", "ai/test_live.py");
  if (n >= 21) add("Race.java");
  if (n >= 22) add("compose.yaml", ".env.example", "ai/Dockerfile");
  if (n >= 23) add("load.sql");
  if (n >= 24) add("bench.mjs");
  if (n >= 17) files["ai/app.py"] = python;
  if (n === 24) files["smoke.mjs"] = read("smoke.mjs");
  return files;
}
export function delta(n) {
  const before = version(n - 1),
    after = version(n);
  return Object.entries(after)
    .filter(([p, s]) => before[p] !== s)
    .map(([p]) => p);
}
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const n = Number(process.argv[2]),
    dir = process.argv[3] || "work/step-" + n;
  if (!Number.isInteger(n) || n < 2 || n > 24 || existsSync(dir))
    throw Error("指定 2–24 的步骤号和全新的目录，已有目录不会改写。");
  for (let [p, s] of Object.entries(version(n))) {
    mkdirSync(dirname(dir + "/" + p), { recursive: true });
    writeFileSync(dir + "/" + p, s + "\n", { flag: "wx" });
  }
  console.log(dir);
}
