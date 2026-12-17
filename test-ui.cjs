(async function () {
  const { chromium } = require(
    process.env.PW_PATH ||
      "D:/codex/temp/repair-check/node_modules/playwright-core",
  );
  const assert = require("node:assert/strict"),
    fs = require("node:fs"),
    path = require("node:path");
  const url = "http://127.0.0.1:4317/";
  const b = await chromium.launch({
    channel: "msedge",
    headless: true,
    args: ["--disable-gpu", "--disable-background-networking"],
  });
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 920 } });
    p.setDefaultTimeout(3500);
    const errors = [];
    p.on("pageerror", (e) => {
      console.error(e);
      errors.push(e.message);
    });
    fs.mkdirSync("D:/codex/temp/reader-samples", { recursive: true });
    const data = await (await p.request.get(url + "data")).json();
    const act = (k) => p.locator(`[data-act="${k}"]:visible`).first().click();
    const key = "lab.study.v1",
      db = () =>
        p.evaluate((key) => JSON.parse(localStorage.getItem(key)), key);
    const same = async (id) =>
      assert.equal(
        await p.locator("article h1").textContent(),
        [
          ...data.lessons,
          ...data.topics,
          ...data.algorithms,
          ...data.workshop,
        ].find((l) => l.id === id).title,
      );
    const goto = async (route) => {
      await p.goto(url + "#" + route);
      await p.locator("main h1").first().waitFor();
    };
    await p.goto(url);
    await p.locator(".home").waitFor();
    assert.equal(await p.locator("nav button").count(), 5);
    assert.equal(await p.locator("textarea,input").count(), 0);
    assert.equal(await p.locator(".volumes .direction").count(), 4);
    await p.evaluate(async () => {
      for (const src of [
        "academy.png",
        "midnight.png",
        "familiar.png",
        "realm.png",
        "volumes.png",
        "quests.png",
        "relics.png",
      ]) {
        const image = new Image();
        image.src = src;
        await image.decode();
        if (image.naturalWidth < 1000) throw new Error(src);
      }
    });
    for (let stage = 1; stage <= 4; stage++) {
      const first = data.lessons.find((lesson) => lesson.stage === stage);
      const book = p.locator(".volumes .direction").nth(stage - 1);
      assert.equal(await book.getAttribute("data-act"), "go:" + first.id);
      assert.equal(await book.locator(".scene-" + stage).count(), 1);
    }
    await p.keyboard.press("Control+k");
    await p.locator("dialog #search:focus").waitFor();
    await p.keyboard.press("Escape");
    await act("go:text");
    await same("text");
    await p.locator(".skip").focus();
    await p.keyboard.press("Enter");
    assert(
      await p
        .locator("article h1")
        .evaluate((el) => document.activeElement === el),
    );
    await act("heading:5");
    await p
      .locator('.toc [data-act="heading:5"][aria-current="location"]')
      .waitFor();
    await act("heading:-1");
    assert.equal(await p.evaluate(() => scrollY), 0);
    await p
      .locator('.toc [data-act="heading:-1"][aria-current="location"]')
      .waitFor();
    await act("fav:text");
    await act("note");
    await p.locator("dialog textarea").fill("自己的笔记<abc>");
    await act("close");
    await act("heading:1");
    await p.waitForTimeout(200);
    const y = await p.evaluate(() => scrollY);
    assert(y > 100);
    await act("page:home");
    await act("go:text");
    assert(Math.abs(y - (await p.evaluate(() => scrollY))) < 4);
    await p.reload();
    await same("text");
    assert(Math.abs(y - (await p.evaluate(() => scrollY))) < 4);
    await act("note");
    assert.equal(
      await p.locator("dialog textarea").inputValue(),
      "自己的笔记<abc>",
    );
    await act("close");
    await act("theme");
    await p.reload();
    await same("text");
    assert.equal(await p.locator("html").getAttribute("data-theme"), "night");
    await act("theme");
    await p
      .locator("article>details")
      .filter({ hasText: "自由作答" })
      .locator("summary")
      .first()
      .click();
    await p.locator("[data-k=try_text]").fill("6");
    await p
      .locator("article>details")
      .filter({ hasText: "逐步推演" })
      .locator("summary")
      .first()
      .click();
    await act("frame:1");
    await p.click("[data-op=执行]");
    assert((await p.innerText("#lab section")).includes("true"));
    await act("page:algorithms");
    await same("t0");
    await act("go:t1");
    await same("t1");
    await act("go:a1");
    await same("a1");
    await act("fav:a1");
    await act("wrong");
    await act("filter:wrong");
    assert.equal(await p.locator(".shelf .item").count(), 1);
    await act("filter:star");
    assert.equal(await p.locator(".shelf .item").count(), 1);
    await p.locator("article textarea:not(.CodeMirror textarea)").fill("draft");
    await act("page:courses");
    await same("text");
    assert.equal(await p.locator("[data-k=try_text]").inputValue(), "6");
    await act("page:algorithms");
    await same("a1");
    assert.equal(
      await p
        .locator("article textarea:not(.CodeMirror textarea)")
        .inputValue(),
      "draft",
    );
    await act("solved");
    await act("filter:wrong");
    assert.equal(await p.locator(".shelf .item").count(), 0);
    await act("page:project");
    await same("w1");
    await act("go:w9");
    await act("step:1");
    await act("node:2");
    await act("go:w10");
    await act("phase");
    assert(
      (await p.locator("#component").textContent()).includes("GET") ||
        (await p.locator("#component").textContent()).includes("读取"),
    );
    await act("page:interview");
    for (let s of [
      "Java",
      "MySQL",
      "Redis",
      "Spring",
      "JVM",
      "并发",
      "操作系统",
      "计算机网络",
      "AI 应用",
      "Agent",
      "项目",
    ]) {
      await act("category:" + s);
      assert((await p.locator("section details").count()) >= 2, s);
      await p.locator("section details summary").first().click();
      assert(
        (await p.locator("section details[open]").first().innerText()).includes(
          "面试官追问",
        ),
      );
    }
    await p.locator("section details[open] button").first().click();
    await act("category:已收藏");
    assert.equal(await p.locator("section details").count(), 1);
    await act("category:模拟面试");
    await act("draw");
    await act("reveal");
    await p.locator("section summary").first().click();
    await act("type:3");
    await act("random");
    await act("attempt");
    assert.equal((await db()).history.length, 1);
    await act("category:求职资料");
    await act("career:2");
    await act("add:0");
    await p.locator('[data-k$="jd"]').fill("Java SQL");
    await p.locator('[data-act^="match:"]').click();
    assert((await p.locator('[id^="match"] button').count()) >= 2);
    await act("search");
    await p.fill("#search", "Embedding");
    await p.locator("dialog [data-act='go:vector']").click();
    await same("vector");
    await p.locator(".experiment input").fill("90");
    assert(
      (await p.locator(".experiment output").textContent()).includes("C 和 B"),
    );
    await p.goBack();
    await p.goForward();
    await same("vector");
    await act("settings");
    await p.evaluate(() =>
      document
        .querySelector(".pad .CodeMirror")
        .CodeMirror.setValue('print("恢复测试")'),
    );
    await p.evaluate(() =>
      document.querySelector(".recall [data-st=no]").click(),
    );
    await act("export");
    await p.waitForFunction(
      () => document.querySelector("#savedPath")?.textContent.length > 0,
    );
    const file = (await p.locator("#savedPath").textContent()).replace(
      "已保存到 ",
      "",
    );
    assert.equal(path.dirname(file), path.resolve("backups"));
    assert.equal(
      JSON.parse(fs.readFileSync(file)).values.notetext,
      "自己的笔记<abc>",
    );
    await p.setInputFiles("#import", {
      name: "bad.json",
      mimeType: "application/json",
      buffer: Buffer.from("{}"),
    });
    await p.getByText("备份格式或版本无效", { exact: false }).waitFor();
    await p.setInputFiles("#import", file);
    await act("restore");
    await p.locator(".home").waitFor();
    assert.equal((await db()).values.notetext, "自己的笔记<abc>");
    assert.equal((await db()).values.sample_vector, 'print("恢复测试")');
    assert.equal((await db()).values.pass_vector, -1);
    fs.renameSync(file, "D:/codex/temp/" + path.basename(file));
    const seed = {
      version: 1,
      id: "a1",
      values: {
        "note1-1": "旧笔记",
        "draft1-1": "旧代码",
        sa1: 1,
        drafta1: "old",
        cv0: "简历",
      },
      jobs: [],
      history: [],
      scroll: { "1-1": 200 },
    };
    await p.evaluate(
      ([key, x]) => localStorage.setItem(key, JSON.stringify(x)),
      [key, seed],
    );
    await p.reload();
    await act("notebook");
    assert.equal(await p.locator('dialog [data-act="archive"]').count(), 0);
    assert.equal(await p.locator("dialog > details").count(), 3);
    assert.equal((await db()).values["note1-1"], "旧笔记");
    await act("close");
    await act("page:algorithms");
    await same("a1");
    await act("filter:wrong");
    assert.equal(await p.locator(".shelf .item").count(), 1);
    assert.equal((await db()).values["draft1-1"], "旧代码");
    console.log(
      "PASS home, resume, notes, favorites, dark mode, independent progress, project, interviews, backups & legacy",
    );
    await p.setViewportSize({ width: 390, height: 844 });
    await act("page:home");
    await act("page:courses");
    await act("catalog");
    await p.locator("dialog [data-act='go:text']").click();
    await same("text");
    const width = async () =>
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        p.url(),
      );
    const main = data.lessons.filter((l) => l.stage);
    for (let l of main) {
      await same(l.id);
      assert.equal(
        await p.locator(".chapterTitle .scene-" + l.stage).count(),
        1,
      );
      await width();
      await p.evaluate(() => {
        for (
          let i = 0;
          i < document.querySelectorAll(".track button").length;
          i++
        )
          document.querySelectorAll(".track button")[i].click();
        for (const d of document.querySelectorAll("article details"))
          d.open = true;
      });
      assert.equal(await p.locator(".frame").textContent(), l.steps.at(-1)[1]);
      await width();
      if (l !== main.at(-1)) await p.locator(".turn").last().click();
    }
    console.log(
      "PASS",
      main.length,
      "consecutive lessons, examples & visualizations",
    );
    for (const [route, items] of [
      ["courses", data.lessons.filter((l) => !l.stage)],
      ["algorithms", [...data.topics, ...data.algorithms]],
      ["project", data.workshop],
    ]) {
      for (let l of items) {
        await p.evaluate(
          ([route, id]) => {
            location.hash = "#" + route + "/" + id;
          },
          [route, l.id],
        );
        await p.waitForFunction(
          (t) => document.querySelector("article h1")?.textContent === t,
          l.title,
        );
        await p.evaluate(() => {
          for (
            let i = 0;
            i < document.querySelectorAll(".track button").length;
            i++
          )
            document.querySelectorAll(".track button")[i].click();
          for (const d of document.querySelectorAll("article details"))
            d.open = true;
        });
        if (l.steps)
          assert.equal(
            await p.locator(".frame").textContent(),
            l.steps.at(-1)[1],
          );
        if (l.id === "w15")
          fs.writeFileSync(
            "D:/codex/temp/reader-samples/Direct.java",
            await p
              .locator(".code")
              .filter({ hasText: "class Direct {" })
              .locator("code")
              .textContent(),
          );
        if (l.no)
          assert(
            (await p.locator("article").textContent()).includes(
              "static void main",
            ),
            l.no,
          );
        await width();
      }
      console.log("PASS", route, items.length, "mobile articles");
    }
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})();
