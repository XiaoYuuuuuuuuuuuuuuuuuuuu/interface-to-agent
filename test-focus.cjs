const assert = require("node:assert/strict");
const { chromium } = require(
  process.env.PW_PATH ||
    "D:/codex/temp/repair-check/node_modules/playwright-core",
);
const base = "http://127.0.0.1:4317/";
(async () => {
  const browser = await chromium.launch({
    channel: "msedge",
    headless: true,
    args: ["--disable-background-networking", "--disable-gpu"],
  });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(6500);
    const data = await (await page.request.get(base + "data")).json();
    assert.equal(data.lessons.filter((x) => x.review).length, 18);
    assert.equal(data.lessons.filter((x) => x.snippet).length, 14);
    for (const x of data.lessons)
      assert(x.depth && data.chapters[x.chapter].goal);
    const go = async (hash) => {
      await page.goto(base + "#" + hash);
      await page.waitForSelector(".paper article");
      await page.evaluate(() => document.fonts.ready);
    };
    const run = async (expected) => {
      await page.locator(".pad [data-st=run]").click();
      await page.waitForFunction(
        () => !document.querySelector(".pad [data-st=run]").disabled,
        null,
        { timeout: 18000 },
      );
      const output = await page.locator(".pad .console").innerText();
      assert(output.includes(expected), output);
    };
    const edit = (code) =>
      page.evaluate(
        (s) =>
          document.querySelector(".pad .CodeMirror").CodeMirror.setValue(s),
        code,
      );
    await page.goto(base + "#home");
    await page.getByText(/求职导读 · Java 后端/).click();
    await page.getByText(/读原理 · 会话与资源授权/).click();
    await page.waitForURL("**/#courses/session");
    await go("courses/hashspread");
    await page.getByText("略过选读，继续主线").click();
    await page.waitForURL("**/#courses/queue");
    await go("courses/session");
    await page.getByText(/审查 AI 生成的代码/).click();
    await page.getByText("问题、修复与回归测试").click();
    await page
      .getByText(/关联实战 · /)
      .first()
      .click();
    await page.waitForURL("**/#project/w7");
    await go("project/w20");
    await page.getByText(/选读 · 真实 Embedding/).click();
    assert(
      (await page.locator("article").innerText()).includes(
        "live.py --evaluate",
      ),
    );
    await go("algorithms/t0");
    await run("2\n1");
    await page.fill("textarea.stdin", "4 2 2 1 3");
    await run("3");
    await go("algorithms/a128");
    const good = data.algorithms.find((x) => x.no === "128").solution;
    await edit(good.replace("return best;", "return 4;"));
    await run("隐藏边界未通过");
    await edit(good);
    await run("隐藏边界通过");
    await page.reload();
    await page.waitForSelector(".pad .CodeMirror");
    assert.equal(
      await page.evaluate(() =>
        document.querySelector(".pad .CodeMirror").CodeMirror.getValue(),
      ),
      good,
    );
    await go("algorithms/t0");
    assert.equal(await page.inputValue("textarea.stdin"), "4 2 2 1 3");
    for (const [width, height] of [
      [1920, 1080],
      [1440, 900],
      [1366, 768],
      [390, 844],
    ]) {
      await page.setViewportSize({ width, height });
      await go("courses/paging");
      await page.waitForSelector(".scopeLine");
      await page.evaluate(() => scrollTo(0, 0));
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await page.waitForTimeout(500);
      await page.screenshot({
        path: "D:/codex/temp/reader-samples/focus-" + width + ".png",
      });
    }
    await page.goto(base + "#interview");
    await page.locator('[data-act="category:MySQL"]:visible').first().click();
    await page.getByText("游标分页遇到相同时间会怎样？").click();
    await page
      .getByText("继续追问 · 如何在项目里证明？")
      .filter({ visible: true })
      .first()
      .click();
    await page.getByText("对应课程 · 稳定排序与游标分页").click();
    await page.waitForURL("**/#courses/paging");
    await page.getByText("自由作答与参考思路").first().click();
    assert(
      (await page.locator("article").innerText()).includes(
        "紧接着漏掉哪条记录",
      ),
    );
    assert.deepEqual(errors, []);
    console.log(
      "PASS depth, optional navigation, code review, project links, provider guide, ACM, wrong and correct algorithm, drafts and responsive widths",
    );
  } finally {
    await browser.close();
  }
})();
