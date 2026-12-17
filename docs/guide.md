# 数据恢复、项目搭建与测试

[返回项目首页](../README.md)

## 原有数据

继续使用原域名、端口、浏览器个人资料与 lab.study.v1 存储键。旧的学习项 ID、自评、检查、草稿、滚动位置与笔记仍保留在本机数据和 JSON 备份中。旧任务与新知识章节无法准确一一映射，因此未将旧任务的完成状态当成新文章的已读状态。旧算法题按题号延续草稿与错题。职位、简历和自测记录沿用原数据。

数据只在当前浏览器中自动保存。建议在清理浏览器或换设备前，从右上角“阅读设置与数据备份”导出 JSON 到网站目录下的 backups。恢复需要选择文件并确认覆盖，请先导出仍需保留的现有数据。不同浏览器、端口与隐私窗口不共享记录，不要在多个标签页同时编辑。压缩包不含个人数据。

## 项目对照工程

在自己的 D 盘练习仓库里逐步增加文件。每步列出了新增与修改后的完整文件。也能从网站目录执行以下命令生成独立快照，已存在的目录不会被覆盖。

```powershell
node workshop.mjs 2
node workshop.mjs 11
node workshop.mjs 16
node workshop.mjs 20
node workshop.mjs 24
```

目录依次为 work/step-2 等。第 1 步设计需求，没有预置代码。第 2 步只需要 Maven 工程和健康检查，第 11、16、20、24 步分别对应四个阶段结束时的版本。可在命令最后附一个不存在的 D 盘目标目录。完整参考实现也保存在 repair。旧版 stage.mjs 和 lesson.mjs 保留供查阅旧练习。

## 运行练习后端

Java 17、Maven 3.9，Spring Boot 3.4.5 与 MyBatis Starter 3.0.4。以下用 PowerShell，打开新终端时按需复用 D 盘设置。JDK 可在现有环境直接用。练习服务没有生产级登录防护，测试账号和示例密码只用于本地，禁止接入真实实验室数据。

```powershell
$env:TEMP='D:\codex\temp'
$env:TMP=$env:TEMP
$env:PIP_CACHE_DIR='D:\codex\temp\pip'
$env:MAVEN_OPTS='-Dmaven.repo.local=D:/codex/temp/repair-m2 -Djava.io.tmpdir=D:/codex/temp'
# 在 repair 或第 11、16、20、24 步的对照目录
mvn package
java -jar target/repair-1.jar
```

默认 127.0.0.1:18320，内置 H2 文件库保存在运行目录 data，独立测试使用 H2 内存库。MySQL 课请使用真实 MySQL 测试库。首次建库后执行 `source src/main/resources/schema.sql`。若要切换应用，将当前进程环境 DB_URL 设为 `jdbc:mysql://127.0.0.1:3306/lab`，DB_USER、DB_PASS 使用专用练习库凭据，再启动 jar。不要连接已有业务库。单独启动时 Redis 指向 127.0.0.1:16380，可以先不启用。练习 Redis 可用 `redis-server --bind 127.0.0.1 --port 16380`。

使用 IDE 打开 demo.http，首先登录 A/demoA 或 B/demoB，保留 JSESSIONID，两个账号使用独立 Cookie。C 为零工单对照。每个新库的前四条为种子数据，后续写操作会改变结果。命令行也可在第二个终端执行下列请求。

```powershell
$base='http://127.0.0.1:18320'
Invoke-RestMethod "$base/login" -Method Post -ContentType application/json -Body '{"name":"A","password":"demoA"}' -SessionVariable a
Invoke-RestMethod "$base/tickets?device=E01" -WebSession $a
Invoke-RestMethod "$base/manual/E01"
```

第一阶段在后端目录执行 `node smoke.mjs 1`。演示会创建并关闭一张虚构工单。测试失败请检查端口和 cookie，检查数据是否为全新种子，切勿为了重置课内数据去删除其他数据库。

## 运行第二、三阶段

进入第 16、20 或 24 步的 ai 子目录。Python 3.12 与虚拟环境，依赖仅安装到 D 盘。此机器也可直接用现有测试解释器 `D:\codex\temp\repair-env\Scripts\python.exe` 代替 python。若没有 py -3.12，使用本机 Python 3.12 的完整路径。

```powershell
py -3.12 -m venv .venv
# 第 16 步用 requirements.txt，第 19 步起改成 graph.txt
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m pytest -q
.\.venv\Scripts\python.exe evaluate.py
.\.venv\Scripts\python.exe -m uvicorn app:app --port 18321
```

Java 保持运行，再从后端目录运行 `node smoke.mjs 2` 或 `node smoke.mjs 3`。期望 E02-1 引用，第三阶段还有 agent OK。冻结方案后才运行 `python evaluate.py --frozen` 查看开发、封存和总数。第三阶段起 `node faults.mjs` 使用已打包的 jar 和独立端口 18460、18461 测试越权、重复请求及超时。模拟 Java 直调的端点用 `python -m uvicorn mock:app --port 18322`。

默认只运行固定特征、内存 SQLite 向量检索和确定性摘录，路由是可测试的规则，工具结果由 Java 按会话取得。真实联调是可选的，只在独立 Python 进程指定 MODEL_KEY、MODEL 和 USE_REAL=yes，使用兼容 JSON 输出的 Chat Completions 模型。不要把密钥写进学习站、仓库或日志。会将测试问题和候选自写段落提交给外部模型，可能计费。先直接测试 Python 端，Java 默认读取限时 2.5 秒，实调时需要协调预算。训练、模型部署和多智能体框架不在核心范围。

## 运行第四阶段

先停止上面占用 18320 的本地练习应用。Docker Desktop 保持原有磁盘配置。在 repair 或第四阶段完成版运行以下命令。Compose 中只有 Java 暴露在主机回环地址，内部使用 mysql、redis 和 ai 服务名。.env.example 仅有虚构练习库口令。初始化脚本在空卷首次生效，应用启动也会幂等检查三表和种子。卷名按 Compose 项目隔离。

```powershell
mvn package
docker compose up -d --build --wait
docker compose ps
node smoke.mjs 4
node bench.mjs
docker compose logs --tail 30 java ai
docker compose down
```

down 保留练习数据卷。load.sql 会插入一万条虚构记录，仅在隔离练习库使用。bench.mjs 每次先预热 40 次，再测 400 次。机器和数据变化时重新设对照，不能直接复用别人的性能结论。

## 第 20 步选读实验

默认的 `app:app` 保留原有离线规则。使用第 20 步及以后的工程快照，在 ai 目录激活已安装 graph.txt 的虚拟环境，先执行 `python -m pytest -q test_live.py`。本地替身会打乱向量返回顺序，模拟错误的引用、目标被替换、模型超时和索引失配。

需要真实联调时，在独立终端的进程环境设置 `MODEL_BASE`（含版本路径的 HTTPS 地址）、`MODEL_KEY`、`MODEL` 和 `EMBED_MODEL`。使用兼容 embeddings 与 chat/completions 的服务，对话模型还要支持 JSON 对象和工具调用。每次请求会向供应商发送相应的练习文本，可能产生费用。不要发送个人数据、真实工单、会话或凭据。仅使用本地回环地址。

1. 在 ai 运行 `python live.py`，将演示手册的 24 个片段向量存入上级目录的 data/manuals.sqlite。切换向量模型、服务地址或文档后重建。小样本用精确余弦排序，先按设备过滤。
2. 停止同端口的个人练习进程，再运行 `python -m uvicorn live:app --host 127.0.0.1 --port 18321`。通过 /docs 比较 E01 F7 与 E02 F7 的 /answer 输出，检查 source、answer 和 original。编号合法与原句一致仍不能保证答案切题。
3. 通过 /plan 提交“查工单7”，模型只能建议单个只读动作。编号不一致、未显式提供唯一目标或多次提议会转澄清。授权仍由 Java /agent 负责。若模型延迟过高，留意 Java 侧超时。此实验不使用默认 LangGraph 的多轮指代规则。
4. 运行 `python evaluate.py` 查看离线基线。可选的 `python live.py --evaluate` 会逐条请求外部服务，仅使用开发集。比较命中、答案与标注来源相符的比例、正确拒答和延迟，检查具体失败问题。结束后停止实验进程，关闭存放凭据的终端，按原方式启动 app:app。

## 维护和回归

网站正文在 course/*.book，每行一节，依次为固定 ID、标题、场景、原理、语言、代码、输出、解读、推演、误区、练习、参考思路、小结。cases.txt 和 frames.txt 按固定 ID 补充案例与可视化状态。topics.txt 以力扣编号关联 algorithm.txt、traces.txt、samples.txt。workshop.txt 定义教程，workshop.mjs 从 repair 生成各步骤文件。修改后重启 Node 服务。保留固定 ID，避免旧笔记错位。

focus.mjs 维护章节顺序、学习深度和本章目标。新增课程由 course/focus.txt 和 variations.txt 通过课程 ID 配对，snippets.txt 补充环境示例。fieldwork.txt 关联每步项目的排查方法，reviews.txt 同时为课程、项目和面试提供反例。算法边界样例保存在服务端的 hidden.txt，每题按题号匹配，浏览器只保存草稿。

测试需要 JDK 17、Python 3.12 与项目 graph.txt 环境。测试脚本默认使用 D:/codex/temp 下的工具，BOOK_PY 可指定替代解释器，PW_PATH 可指定 playwright-core。网站本身无 npm 运行依赖。

- `npm test` 核对教材、示例输出、全部 Java 算法样例与旧版兼容项。
- `npm run test:ui` 在网站运行时使用独立 Edge 会话验证五个页面、备份和迁移。测试备份完成后移入 D 盘临时目录。
- `npm run test:framework` 使用本机 Maven 离线缓存测试 JUnit、Spring MVC 和 MyBatis。
- `node test-databases.mjs` 需要已启动的 Docker 与本机 mysql:8.4、redis:7-alpine 镜像。使用独立临时容器，不映射端口和已有数据目录。
- `npm run test:focus` 在运行中的本机站点检查新导读、选读、代码审查、实战、算法判题、草稿与面试跳转。Docker 运行测试需串行执行。
- 详见 TESTED.md 的实测范围与局限。
