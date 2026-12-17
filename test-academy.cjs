const { chromium } = require(
  process.env.PW_PATH ||
    "D:/codex/temp/repair-check/node_modules/playwright-core",
);
const assert = require("node:assert/strict");
const url = "http://127.0.0.1:4317/";
(async () => {
  const b = await chromium.launch({
    channel: "msedge",
    headless: true,
    args: ["--disable-gpu"],
  });
  try {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    p.on("pageerror", (e) => {
      errors.push(e.message);
      console.error(e);
    });
    p.setDefaultTimeout(5300);
    const click = (selector) => p.locator(selector).first().click();
    const act = (k) => click('[data-act="' + k + '"]:visible');
    const go = async (k) => {
      await p.goto(url + "#" + k);
      await p.waitForSelector("main h1");
    };
    const cm = (fn) => p.locator(".pad .CodeMirror").first().evaluate(fn);
    const output = () => p.locator(".traceState pre").textContent();
    const run = async () => {
      const response = p.waitForResponse((r) => r.url() === url + "run", {
        timeout: 18000,
      });
      await click(".pad [data-st=run]");
      return (await response).json();
    };
    await go("home");
    await click("[data-st=review]");
    await p.waitForSelector("dialog .recall");
    await act("close");
    await act("settings");
    for (const k of ["motion", "ambient", "companion"])
      await click("[data-view=" + k + "]");
    await act("close");
    await p.reload();
    await p.waitForSelector(".painting");
    assert.equal(await p.locator(".fox:visible,.fireflies:visible").count(), 0);
    await act("settings");
    for (const k of ["motion", "ambient", "companion"])
      await click("[data-view=" + k + "]");
    await act("close");
    await p.emulateMedia({ reducedMotion: "reduce" });
    assert.equal(await p.locator(".fireflies:visible").count(), 0);
    assert(await p.locator(".painting .fox").isVisible());
    await act("page:map");
    const data = await (await p.request.get(url + "data")).json();
    for (let i = 1; i <= 4; i++) {
      await click(".region[data-area='" + i + "']");
      const ids = data.lessons.filter((l) => l.stage === i).map((l) => l.id);
      assert.deepEqual(
        await p
          .locator("[data-node]")
          .evaluateAll((els) => els.map((x) => x.dataset.node)),
        ids,
      );
      for (const id of ids) {
        await click("[data-node=" + id + "]");
        assert.equal(
          await p.locator(".chosenLesson .primary").getAttribute("data-act"),
          "go:" + id,
        );
        for (const k of await p
          .locator(".chosenLesson p .link")
          .evaluateAll((els) => els.map((x) => x.dataset.act.slice(3))))
          assert(data.lessons.some((x) => x.id === k));
      }
    }
    await click("[data-zoom=in]");
    assert.equal(await p.locator("[data-zoom=reset]").textContent(), "150%");
    const box = await p.locator(".viewport").boundingBox(),
      x = box.x + box.width / 2,
      y = box.y + box.height / 2;
    await p.mouse.move(x, y);
    await p.mouse.down();
    await p.mouse.move(x + 80, y + 20, { steps: 6 });
    await p.mouse.up();
    assert.match(await p.locator(".terrain").getAttribute("style"), /80px/);
    await click("[data-zoom=reset]");
    await click(".region[data-area='1']");
    await click("[data-node=list]");
    await click(".chosenLesson .primary");
    await p.waitForSelector(".traceState");
    assert.equal(await output(), "[A, B, D]\nC");
    await click("#lab [data-reset]");
    await click("#lab [data-op=插入]");
    assert.match(await p.locator(".statement").innerText(), /add\(1, "B"\)/);
    await click(".traceTop button");
    await click(".traceTop button");
    await click(".traceTop button");
    assert.equal(await p.locator(".memory input").nth(2).inputValue(), "C");
    assert(await p.locator(".executing").count());
    const cell = p.locator(".memory input").nth(1);
    await cell.fill("XYZ");
    await cell.press("Enter");
    assert.match(await cm((el) => el.CodeMirror.getValue()), /1,"XYZ"/);
    await click(".traceTop button:last-child");
    await click(".traceTop button:last-child");
    await click(".traceTop button:last-child");
    const actual = await run();
    assert.equal(actual.ok, true);
    assert.equal(actual.output, await output());
    await cm((el) =>
      el.CodeMirror.setValue(
        el.CodeMirror.getValue().replace('1,"XYZ"', '8,"XYZ"'),
      ),
    );
    assert.match(await p.locator(".traceState").innerText(), /超出范围/);
    assert.equal((await run()).ok, false);
    await p.waitForSelector(".failedLine");
    await cm((el) => el.CodeMirror.setValue("int n = 8;"));
    assert.match(await p.locator(".traceState").innerText(), /超出示例/);
    await click(".pad [data-st=reset]");
    assert.equal(await output(), "[A, B, D]\nC");
    await click(".recall [data-st=no]");
    await p.waitForSelector(".reason .f3");
    await act("page:home");
    await act("page:map");
    assert.match(
      await p.locator("[data-node=list]").innerText(),
      /当前.*建议复习/,
    );
    await go("courses/hash");
    assert.equal(await output(), "3\n1");
    await cm((el) =>
      el.CodeMirror.setValue(
        el.CodeMirror.getValue().replace(
          'merge(new Key("A")',
          'merge(new Key("B")',
        ),
      ),
    );
    assert.equal(await output(), "1\n2");
    assert.equal((await run()).output, await output());
    await go("courses/text");
    assert.equal(await output(), "[ Java ]\nfalse\ntrue");
    await cm((el) =>
      el.CodeMirror.setValue(
        el.CodeMirror.getValue().replace('new String("java")', "key"),
      ),
    );
    assert.equal(await output(), "[ Java ]\ntrue\ntrue");
    assert.equal((await run()).output, await output());
    await click(".recall [data-st=yes]");
    await p.waitForSelector(".reason .f6");
    await act("page:home");
    await act("page:map");
    assert.match(await p.locator("[data-node=text]").innerText(), /概念掌握/);
    await p.setViewportSize({ width: 390, height: 844 });
    await click(".region[data-area='2']");
    await click("[data-node=rag]");
    await click(".chosenLesson .primary");
    await act("sections");
    await click("dialog [data-act='heading:1']");
    assert.equal(await p.locator("dialog[open]").count(), 0);
    assert(await p.evaluate(() => scrollY > 0));
    const openLesson = async (id) => {
      await p.goto(url + "#courses/" + id);
      await p.waitForSelector('.toolRow [data-act="fav:' + id + '"]');
    };
    const learned = p.locator("#learned");
    await openLesson("syntax");
    await act("page:home");
    await p.evaluate(() => {
      const key = "lab.study.v1";
      const data = JSON.parse(localStorage.getItem(key));
      data.values.read_syntax = true;
      data.values.notesyntax = "保留这条记录";
      localStorage.setItem(key, JSON.stringify(data));
    });
    await p.reload();
    await p.waitForSelector("main h1");
    await openLesson("syntax");
    await learned.waitFor();
    assert.equal(await learned.isChecked(), false);
    assert.equal(await p.locator(".shelf .item svg").count(), 0);
    await p.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await p.waitForTimeout(250);
    assert.equal(await learned.isChecked(), false);
    await learned.check();
    await p.reload();
    assert(await learned.isChecked());
    await openLesson("py");
    assert.equal(await learned.isChecked(), false);
    await learned.check();
    await act("page:home");
    assert((await p.locator(".history .recent").count()) >= 2);
    assert.equal(
      await p.locator(".history .scene,.history img,.history .thumb").count(),
      0,
    );
    await act("page:map");
    await click("[data-st=tree]");
    assert.equal(await p.locator(".treeStage").count(), 5);
    assert.equal(await p.locator(".treeLesson").count(), data.lessons.length);
    assert.match(await p.innerText(".treeStage[open]>summary"), /Python/);
    assert.match(await p.innerText(".treeLesson[open]>summary"), /已学习/);
    await click(".treeChapter[open]>summary");
    assert.equal(
      await p.locator(".treeLesson[open]>summary").isVisible(),
      false,
    );
    await click(".treeStage:last-child>summary");
    await click(".treeStage:last-child .treeChapter>summary");
    await click(".treeStage:last-child .treeLesson>summary");
    await click('dialog [data-act="go:syntax"]');
    assert(await learned.isChecked());
    await learned.uncheck();
    await p.reload();
    await learned.waitFor();
    assert.equal(await learned.isChecked(), false);
    const old = await p.evaluate(
      () => JSON.parse(localStorage.getItem("lab.study.v1")).values,
    );
    assert.equal(old.notesyntax, "保留这条记录");
    assert.equal(old.read_syntax, true);
    assert.equal(old.learned_py, true);
    console.log(
      "PASS manual completion, old records, recent list and nested tree navigation",
    );
    assert.deepEqual(errors, []);
    console.log(
      "PASS all map destinations, pan, zoom, review, evidence, preferences, mobile navigation and 3 live models checked against Java",
    );
  } finally {
    await b.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
