import { data } from "./data.mjs";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, copyFileSync, mkdtempSync } from "node:fs";
const cwd = mkdtempSync("D:/codex/temp/book-spring-");
copyFileSync("repair/pom.xml", cwd + "/pom.xml");
const src = cwd + "/src/test/java/demo/";
mkdirSync(src, { recursive: true });
const lesson = (id) => data.lessons.find((x) => x.id === id).code;
writeFileSync(src + "NameTest.java", "package demo;\n" + lesson("build"));
writeFileSync(
  src + "WebTest.java",
  `package demo;
import org.springframework.web.bind.annotation.*;
import org.apache.ibatis.annotations.*;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.jdbc.core.JdbcTemplate;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
@SpringBootApplication class Demo {}
${lesson("mvc")}
${lesson("mapper")}
@SpringBootTest(classes=Demo.class)
@AutoConfigureMockMvc
class WebTest {
 @Autowired MockMvc mvc;
 @Autowired Stock stock;
 @Autowired JdbcTemplate db;
 @Test void create()throws Exception{
   mvc.perform(post("/titles").contentType("application/json").content("{\\"name\\":\\" Java \\"}"))
      .andExpect(status().isOk()).andExpect(jsonPath("$.name").value("Java"));
   mvc.perform(post("/titles").contentType("application/json").content("{\\"name\\":\\"  \\"}"))
      .andExpect(status().isBadRequest());
 }
 @Test void take(){
   db.execute("CREATE TABLE item(id INT PRIMARY KEY,n INT)");
   db.execute("INSERT INTO item VALUES(7,1)");
   assertEquals(1,stock.take(7));
   assertEquals(0,stock.take(7));
 }
}
`,
);
execFileSync(
  "cmd.exe",
  [
    "/c",
    "mvn",
    "-B",
    "-o",
    "-Dmaven.repo.local=D:/codex/temp/repair-m2",
    "test",
  ],
  { cwd, stdio: "inherit" },
);
