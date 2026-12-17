const {
    chromium,
  } = require("D:/codex/temp/repair-check/node_modules/playwright-core"),
  assert = require("node:assert/strict");
(async () => {
  let b = await chromium.launch({
    channel: "msedge",
    headless: true,
    args: ["--disable-gpu"],
  });
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 860 } });
    p.setDefaultTimeout(5000);
    let errors = [];
    p.on("pageerror", (e) => {
      errors.push(e.message);
      console.error(e);
    });
    const url = "http://127.0.0.1:4317/",
      op = (k) => p.locator('[data-op="' + k + '"]').click(),
      act = (k) =>
        p
          .locator('[data-act="' + k + '"]:visible')
          .first()
          .click();
    const go = async (id) => {
      await p.goto(url + "#courses/" + id);
      await p.waitForFunction(
        (id) => document.querySelector(".recall")?.dataset.id === id,
        id,
      );
    };
    const f = (name, v) => p.fill("#lab [name=" + name + "]", v),
      s = (name, v) => p.selectOption("#lab [name=" + name + "]", v);
    const has = async (str) =>
      assert(
        (await p.innerText("#lab section")).includes(str),
        str + " " + (await p.innerText("#lab section")),
      );
    const db = () =>
      p.evaluate(() => JSON.parse(localStorage.getItem("lab.study.v1")).values);
    const study = (a) =>
      p
        .locator('[data-st="' + a + '"]:visible')
        .first()
        .click();
    await go("text");
    const jumpToFeedback = async (skill, selector) => {
      await p.locator(`#signals [data-skill="${skill}"]`).click();
      await p.waitForFunction((target) => {
        const y = document.querySelector(target)?.getBoundingClientRect().top;
        return (
          y >= document.querySelector("header").offsetHeight &&
          y < innerHeight / 2
        );
      }, selector);
      assert.equal(await p.locator("dialog[open]").count(), 0);
    };
    for (const width of [1280, 390]) {
      await p.setViewportSize({ width, height: 860 });
      await jumpToFeedback(0, "article > h2");
      await jumpToFeedback(1, "article .projectlet[open]");
      await p.locator(".projectlet summary").click();
    }
    await p.setViewportSize({ width: 1280, height: 860 });
    await act("page:home");
    await study("tree");
    await p.click('dialog [data-id="text"][data-skill="1"]');
    await p.click('dialog [data-st="locate"]');
    await p.waitForSelector(".projectlet[open]");
    await p.locator(".projectlet summary").click();
    await s("predict", "同一个对象");
    await op("执行");
    await has("同内容不同对象");
    assert.equal((await db()).pass_text, -1);
    await s("op", "b = a.strip()");
    await op("执行");
    await has("内容不同");
    await act("page:home");
    await study("review");
    await p.click("dialog [data-st=yes]");
    await act("close");
    assert.equal((await db()).pass_text, 1);
    await go("list");
    await op("插入");
    await has("容量 3");
    await op("下一步");
    await op("下一步");
    await has("向右搬移");
    await op("删除");
    await has("size 2");
    await p.click(".projectlet summary");
    await p.locator(".projectlet [data-st=ind]").click();
    const setCode = (t) =>
      p.evaluate(
        (t) =>
          document
            .querySelector(".projectlet .CodeMirror")
            .CodeMirror.setValue(t),
        t,
      );
    const run = async () => {
      await p.click(".projectlet [data-st=run]");
      await p.waitForSelector(".projectlet .console pre", { timeout: 16000 });
    };
    await setCode("names.add(x);");
    await run();
    assert.equal((await db()).failed_list, true);
    await setCode("names.add(1,x);\nnames.remove(3);");
    await run();
    assert.equal((await db()).independent_list, true);
    await p.reload();
    await p.waitForSelector(".projectlet .CodeMirror");
    assert(
      (
        await p.evaluate(() =>
          document
            .querySelector(".projectlet .CodeMirror")
            .CodeMirror.getValue(),
        )
      ).includes("remove"),
    );
    await go("hash");
    await op("加入冲突键");
    await has("BB=2");
    await f("value", "9");
    await op("put");
    await has("Aa=9");
    await f("key", "Z");
    await op("put");
    await f("key", "K");
    await op("put");
    await has("扩容 4 → 8");
    await op("树化示例");
    await has("红黑树");
    await go("thread");
    for (let j = 0; j < 4; j++) await op("轮流运行");
    await has("丢失了 1 次");
    await s("m", "互斥锁");
    await op("创建线程");
    for (let j = 0; j < 5; j++) await op("轮流运行");
    await has("没有丢失");
    await has("唤醒");
    await s("m", "双锁死锁");
    await op("创建线程");
    for (let j = 0; j < 4; j++) await op("轮流运行");
    await has("死锁");
    await go("gc");
    await op("新建对象");
    await op("调用方法");
    await op("返回");
    await op("清空引用");
    await op("模拟 GC");
    await has("回收 1");
    await go("tx");
    await op("BEGIN");
    await op("SELECT");
    await s("who", "B");
    await op("BEGIN");
    await op("UPDATE");
    await s("who", "A");
    await op("UPDATE");
    await has("等待 B");
    await s("who", "B");
    await op("COMMIT");
    await has("余额 70");
    await s("who", "A");
    await op("SELECT");
    await has("普通读 → 100");
    await go("network");
    await op("发送");
    await op("完成传输");
    await has("sid=7");
    await s("path", "查看个人页");
    await op("发送");
    await op("完成传输");
    await has("复用");
    await has("200");
    await go("mvc");
    await s("method", "POST");
    await s("user", "访客");
    await op("发送");
    await op("执行到底");
    await has("403");
    await go("redis");
    await op("执行");
    await f("cmd", "EXPIRE book 5");
    await op("执行");
    await op("前进时间");
    await op("接口读取");
    await has("回源 Java");
    await go("rag");
    await f("q", "未知");
    await op("检索");
    await has("资料不足");
    await f("q", "蓝灯");
    await op("检索");
    await has("就绪");
    await go("state");
    await f("q", "查工单7");
    await s("fault", "首次失败");
    await op("运行一轮");
    await has("重试");
    await has("OPEN");
    await f("q", "它呢");
    await op("运行一轮");
    await has("OPEN");
    const data = await (await p.request.get(url + "data")).json();
    for (const l of data.lessons.filter((l) => l.stage)) {
      await go(l.id);
      assert(
        await p.locator("#lab,.experiment,.figure[data-model]").count(),
        l.id,
      );
      await p.evaluate(() => document.querySelector("#lab [data-op]")?.click());
      await study("no");
      assert.equal((await db())["pass_" + l.id], -1);
    }
    assert.deepEqual(errors, []);
    console.log(
      "PASS all lessons, 3 prototypes, code editing and persistence, concurrency, memory, database, network, Redis, RAG & agent",
    );
  } finally {
    await b.close();
  }
})();
