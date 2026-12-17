# 从接口到智能体｜Java 后端 + AI 应用

这是一套面向有 Java 基础的学习者的交互式教材。通过「实验室智能报修与知识库助手」这个项目，你会先搭建工单服务，再让 AI 根据设备手册回答问题，并通过受控工具查询工单。

- **Java 后端**　从集合与异常处理学起，用 Spring Boot 编写接口，用 MySQL 管理数据，用 Redis 加速查询，再深入事务、并发和系统设计。
- **AI 应用**　用 Python 和 FastAPI 接入大模型，构建带来源引用的检索增强生成（RAG）系统，评测回答质量，再学习 AI Agent 的工具调用与权限控制。

## 快速开始

新版使用方式见 [交互学习说明](INTERACTIVE.md)。打开网站即可做实验。运行内嵌程序时需要启动 Docker Desktop。网页代码执行测试使用 `npm run test:studio`。

打开 [本地学习站](http://127.0.0.1:4317/)。服务没运行时，在 D 盘解压目录双击 start.cmd，或在这个目录执行 `node server.mjs`。启动需要 Node.js 20 以上，实测 24.19.0，无 npm 运行依赖。使用命令行启动时按 Ctrl+C 停止。请固定用 127.0.0.1 和端口 4317。静态站点只监听本机回环地址，手机布局可用浏览器窄窗口查看，未开放局域网访问。

## 昼夜书房与地图

[学习首页](http://127.0.0.1:4317/#home)可以直接继续上次阅读或随手复习。[学习地图](http://127.0.0.1:4317/#map)支持选择地标、课程和前置阅读，地图选中项独立于上次阅读位置。点“进入课程”才会切换主线课程。地图中的概念掌握指原理判断答对，独立应用指在独立模式通过样例，两种记录的详细依据可在知识树查看。

[ArrayList 示例](http://127.0.0.1:4317/#courses/list)的“代码示例”可用滑条或左右箭头逐行推演。在数组格子里修改文字后按回车，代码里的字符串会同步变化。String、ArrayList 和 HashMap 提供这种双向示例。推演针对教材中的语句格式，超出支持范围时请点“运行”查看真实结果。原有 Java、Python、SQLite 运行环境继续使用 Docker Desktop。右上角最后一个按钮包含伙伴、环境光和界面动效三个开关，以及备份与恢复。

## 从哪里开始

首次进入显示学习首页。点“开始学习”从 String 阅读，后续由首页“继续学习”回到上次的系统课程和阅读位置。算法与项目在各自的导航入口续读。手机宽度下点正文左上方的“目录”选章。右上角依次是搜索、笔记与收藏、主题和阅读设置与数据备份。

- 系统课程有 46 节主线。场景、案例、交互实验、代码、预测和反馈穿插在正文中。章节实践可以展开，翻页不检查答案。基本语法与面向对象另有两节可选复习。
- 算法专区按专题讲授，附 Java 实现。通过左侧“46 题”“错题”“收藏”筛选。题目可在 IDEA 中实现，也可以在网站目录运行 `node lesson.mjs a1`，进入 work/a1 后编辑 Solution.java，再执行 `javac -encoding UTF-8 Solution.java` 和 `java Solution`。起始代码故意留白，示例测试只覆盖给出的输入。网页保存草稿，不执行输入的任意代码。
- 项目实战共 24 步。技能用到时，点“前置知识”回教材，浏览器返回可接着读。依次建立 Java 后端、知识库、Agent 与部署版本。
- 面试准备有 11 类问答、收藏、随机口述与专项模拟。证据、简历和职位放在“求职资料”中。

没有日程、打卡和解锁要求。正文顶部“收藏”左侧的“已学习”只能手动勾选，可随时取消。滚动只保存阅读位置，旧的自动阅读记录不会变成手动标记。算法题的掌握状态仍由本人标记。首页和地图中的知识树按学习方向、章节、课程分层展开，可直接进入课程并查看原理判断与动手实践的记录。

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

## 维护和回归

网站正文在 course/*.book，每行一节，依次为固定 ID、标题、场景、原理、语言、代码、输出、解读、推演、误区、练习、参考思路、小结。cases.txt 和 frames.txt 按固定 ID 补充案例与可视化状态。topics.txt 以力扣编号关联 algorithm.txt、traces.txt、samples.txt。workshop.txt 定义教程，workshop.mjs 从 repair 生成各步骤文件。修改后重启 Node 服务。保留固定 ID，避免旧笔记错位。

测试需要 JDK 17、Python 3.12 与项目 graph.txt 环境。测试脚本默认使用 D:/codex/temp 下的工具，BOOK_PY 可指定替代解释器，PW_PATH 可指定 playwright-core。网站本身无 npm 运行依赖。

- `npm test` 核对教材、示例输出、全部 Java 算法样例与旧版兼容项。
- `npm run test:ui` 在网站运行时使用独立 Edge 会话验证五个页面、备份和迁移。测试备份完成后移入 D 盘临时目录。
- `npm run test:framework` 使用本机 Maven 离线缓存测试 JUnit、Spring MVC 和 MyBatis。
- `node test-databases.mjs` 需要已启动的 Docker 与本机 mysql:8.4、redis:7-alpine 镜像。使用独立临时容器，不映射端口和已有数据目录。
- 详见 TESTED.md 的实测范围与局限。

## 开源许可

本项目的自有程序代码采用 [MIT 许可证](LICENSE)。课程正文、题目与题解文稿、插画及其他美术素材不在这项授权范围内，相关权利由各自的权利人保留。第三方组件沿用原许可证，详见 [CodeMirror 许可](web/editor-LICENSE.txt)。
