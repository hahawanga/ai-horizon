# 奇点档案 · AI 末日预言录

[在线使用](https://hahawanga.github.io/ai-horizon/) · [每日动态](https://hahawanga.github.io/ai-horizon/#daily) · [人物档案](https://hahawanga.github.io/ai-horizon/#people) · [下载当前离线版](https://hahawanga.github.io/ai-horizon/offline.html) · [部署手册](docs/AI末日预言录_架构与操作手册.md)

[![每日采集和发布](https://github.com/hahawanga/ai-horizon/actions/workflows/pages.yml/badge.svg)](https://github.com/hahawanga/ai-horizon/actions/workflows/pages.yml)

## 选择语言

网站和离线版支持简体中文、繁体中文、英语、日语、韩语、西班牙语、法语、德语、葡萄牙语。打开网页后，点击右上角带地球图标的 **Language** 切换。也可以通过带语言参数的链接访问，例如 [English](https://hahawanga.github.io/ai-horizon/?lang=en)、[日本語](https://hahawanga.github.io/ai-horizon/?lang=ja) 或 [Français](https://hahawanga.github.io/ai-horizon/?lang=fr)。外部原文和中文编辑详情保留原始文字。邮件正文使用中文。

语言词表保存在 dist/i18n.js。无需联网翻译。使用 Node.js 和 Playwright 执行 `node tests/languages.cjs` 可核对翻译覆盖及窄屏布局。

## 每天自动更新

GitHub Actions 计划于北京时间每天 08:17 执行，主分支更新或手动运行也会触发。公开站由 GitHub Pages 托管，无需自行维护服务器。采集实验室、科技人物博客、新闻订阅与公开 X 链接，展示近 90 天的相关原文标题和链接。有预测措辞的文章优先。某个源暂时不可用时会显示状态，并尽量保留公开缓存中的近期链接。平台调度可能延迟，连续 60 天无仓库活动时需检查定时工作流是否被停用。

“每日动态”在构建时刷新，人工核验记录的发布日期单独显示。自动采集不直接修改人物成功率。微博导入可在独立运行环境中配置。

| 方式 | 可用功能 |
|---|---|
| GitHub Pages、独立 HTML | 原始发言、复盘、人物标签、当前浏览器投票与收藏、日历提醒 |
| Python 服务 | 共享票数和个人复核，配置 HTTPS 与 SMTP 后可确认订阅并自动发信 |

自行发布时，Fork 项目，在 Settings → Pages 把 Source 设为 GitHub Actions，在 Actions 启用工作流并点击 Run workflow。要部署互动版，按手册开篇 B 节安装 deploy 目录下的 systemd 服务。代码采用 [MIT 许可证](LICENSE)，第三方材料见 [资料说明](NOTICE.md)。

## 档案范围


这个项目把公开原始资料和可独立核查的预言分开保存。本版包含 30 份资料、41 条预言、16 位科技人物及 6 个机构或联合署名。浏览时无需 Python、数据库服务或 API 密钥。想继续维护档案时，使用 Python 3.11 或更新版本，采集与出站均只依赖标准库。

## 打开网站

解压整个压缩包，双击 `dist/index.html`。文件夹里的脚本、样式和图片请一起保留。另行提供的单文件 HTML 可独立打开。原文链接需要网络，部分平台要求登录。

- 搜索框支持空格分隔多个条件。按 / 聚焦搜索框。点卡片看原文定位、核验方法和相关预测。
- 用“预测年份”找某年的预言，用“更多筛选 → 发布年份”找当年说过的话。“更多筛选”也可以导出当前全部匹配项。
- 时间轴默认按窗口末年排列，可切换到发布时间。来源索引按原文归集。同一篇原文可对应多条预言。
- 收藏只保存在本浏览器。浏览器可能隔离本地文件的存储，移动 HTML 后请保留原来的 CSV 导出。

## 开启互动网站

Windows 用户解压后可以双击 `启动网站.cmd`。也可以在项目根目录执行以下命令，要求 Python 3.11 或更高版本。按 Ctrl+C 可停止。

```bash
python server.py --open
```

- 人物档案可按姓名或机构查找。点击人名打开全部站内记录。成功率按已实现除以可判定条数计算，小样本附分子和分母。点击“预言复盘”检查具体结论和后续证据。
- 单文件版选择“相信”或“不相信”时仅在本机保存，点击铃铛可下载日历，查看到期邮件示例。“更多筛选 → 我的投票”可回看选择。已到期或有明确结论后，详情中另有个人结果判断。
- 服务默认在 [本机网站](http://127.0.0.1:8765/) 运行，同一服务各浏览器可共享票数并改票。独立 HTML 与服务端投票不自动同步。
- 邮件需要持续运行的 HTTPS 服务和可用的发信账户。通过进程环境配置 PUBLIC_URL、SMTP_HOST、SMTP_USER、SMTP_PASSWORD、SMTP_FROM。仅在配置齐全时显示邮箱输入框。程序不自动读取 .env 文件。具体部署、通知时间、退订和清理见手册第 7 节。
- 邮箱确认后，到观察日结束后的次日北京时间 09:00 起发送原始发言、用户当时的选择和核验进展。证据未齐时先告知进展，之后一年内有明确结论再补发一次。没有可推算日期的预言不设提醒。

## 开始维护

在解压目录打开终端。下文使用 `python` 表示 Python 3.11+ 解释器。Windows 可改成 `py -3.11` 或解释器完整路径，Linux 可用 `python3`。

```bash
python archive.py init
python archive.py check
python archive.py due
python -m unittest discover -s tests -v
```

旧版编辑库单独保留，旧库自录的条目需要按新版标准复核后迁入。初次运行自动建立 `runtime/editor-v2.db`，只导入一次 `data/archive.json`。再次启动保留新增、修改与撤下记录。不要直接编辑生成文件 `dist/archive.js`。

## 用一份真实资料演练

下面的命令使用全新的独立示例数据库，首次导入的候选编号为 1。示例是 Dario Amodei 2024 年 10 月的文章。执行到 approve 只会改变示例数据库，默认站点不受影响。

```bash
python archive.py --db runtime/demo.db import examples/inbox.json
python archive.py --db runtime/demo.db pending
python archive.py --db runtime/demo.db draft 1 runtime/draft.json
python archive.py --db runtime/demo.db approve examples/approved.json --reason "已核对原文时间与条件"
python archive.py --db runtime/demo.db check
```

预期看到 31 份资料、42 条预言。对比 `runtime/draft.json` 与 `examples/approved.json` 可了解编辑应补哪些内容。这个示例库再次运行时会去重。如果希望重新演练，可改用一个新的数据库文件名。

## 采集、审核、输出

```bash
python archive.py fetch
python archive.py pending
```

fetch 默认尝试 data/feeds.json 中启用的公开源，候选留在本机。需要生成“每日动态”时运行 `python daily.py`。某个源超时会继续处理其他源，最终返回 2。X 和 Reddit 默认关闭，微博可导入授权导出的 statuses JSON。设置方式见架构文档。无网络时可按 `examples/inbox.json` 准备资料，用 `python archive.py import 文件名.json` 导入。

审核时用真实候选编号替换下面的 7。打开原文后用 UTF-8 编辑器补全表单，选择“批准”或“拒绝”其中一条命令。

```bash
python archive.py draft 7 runtime/form.json
python archive.py approve runtime/form.json --reason "已核对原文和时间"
python archive.py reject 7 --reason "只有转述，没有可追溯原帖"
```

通过审核后生成可分发文件。每次构建都会刷新 `dist/archive.js`，指定的 HTML 文件如已存在也会被替换。只读站点可单独部署 `dist/` 目录。详细设计、原始凭据和数据库都不要放入静态目录。

```bash
python archive.py check
python archive.py build --html runtime/AI末日预言录.html
python archive.py export runtime/release.json
```

## 项目文件

| 路径 | 用途 |
|---|---|
| daily.py | 定时刷新原文链接、日期、来源状态和公开缓存 |
| .github/workflows/pages.yml | 云端测试、采集和公开发布 |
| deploy/ | 自托管 Web、采集定时器和邮件任务 |
| dist/ | 可直接打开的中文版网站 |
| data/archive.json | 初始公开档案，按来源和预言拆分 |
| data/experts.json | 发言人名录、身份与搜索别名 |
| server.py | 投票、邮箱确认、到期通知与退订 |
| data/feeds.json | 订阅源与可选的授权接口配置 |
| collectors.py | RSS、Atom、X、Reddit、微博导入 |
| archive.py | SQLite、校验、审核、变更历史与静态构建 |
| examples/ | 真实原文的导入和审核表单示例 |
| tests/ | Python 自动化测试与可选浏览器回归测试 |
| docs/ | 详细设计、接入约定、运维及后续扩展 |

详细说明见 [架构与操作文档](docs/AI末日预言录_架构与操作手册.md)。

## 每日动态的来源与复核

- 在原有 OpenAI、Google DeepMind、Sam Altman 和 Simon Willison 之外，订阅 [Elad Gil](https://blog.eladgil.com/)、[Sebastian Raschka](https://magazine.sebastianraschka.com/) 和 [Lilian Weng](https://lilianweng.github.io/)。没有近 90 天相关更新的作者可能暂时没有条目。
- [Latent Space](https://latent.space/feeds/) 和 [Techmeme](https://www.techmeme.com/) 提供新闻链接。程序从订阅正文中提取允许名单内的 X 链接，保留新闻和原帖各自的日期。
- [Winter Research](https://app.winterresearch.com/b/ai) 与 [XWorkMind](https://xworkmind.com/zh-CN/rankings/articles?sort=likes&zone=overseas) 仅检查公开页面和 robots.txt，不使用登录凭证、付费接口或绕过访问限制。日报中一组摘要可能对应多篇原帖，因此仅发布账号和链接。榜单仅使用可配对的长文标题与作者。来源不可用时保留近期缓存。
- discovery.py 管理白名单和人工核对过的跨平台同文关系。X 日期取自帖子 ID 的 UTC 时间。相同 URL 和已核对的跨平台文章在全部来源中仅显示一次，点击任一相关来源标签仍能找到。预测措辞只用于排序，发布正式预测前须回到原始发言确认人物、时间、指标与期限。
- 默认无需 X 密钥。直接搜索 X 和 Reddit 是单独的可选流程。各站收录范围、时效和访问限制不同，不能保证覆盖每一条发言。

## 服务器同步 GitHub Pages

工作流每天采集一次。可选的 X 和 Reddit 采集使用仓库 Actions Secrets 中的 X_BEARER_TOKEN、REDDIT_ACCESS_TOKEN 和 REDDIT_USER_AGENT。仅在准备好平台授权及 API 费用预算后设置。Reddit 令牌需要在过期前自行轮换。缺少凭据时跳过对应平台。社交线索仅展示允许账号的链接、署名和日期。不会自动计分。

服务器可使用 deploy/ai-horizon-sync.service 和同名 timer 代替服务器本地采集任务。按手册安装 Web 服务后将这两个文件放入 /etc/systemd/system，执行以下命令。避免同时启用 daily.timer。程序从本项目的 GitHub Pages 读取 daily-v2.js（旧版 daily.js 继续提供兼容数据），解析并校验 JSON 后原子更新本机文件，失败时保留原内容。每小时第 05、35 分钟检查更新，投票数据库不会上传。代码和人工档案变更需另行更新服务器版本。分叉项目请修改 sync_pages.py 的 URL。

```sh
systemctl daemon-reload
systemctl enable --now ai-horizon-sync.timer
systemctl start ai-horizon-sync.service
journalctl -u ai-horizon-sync.service -n 10
```
