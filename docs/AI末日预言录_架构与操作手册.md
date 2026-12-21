# AI 末日预言录｜架构与操作手册

**版本 4.0　·　2026 年 12 月 21 日　·　面向开发者、资料编辑与复核人员**

## 多语言版

公开站点和离线网页由同一次 GitHub Actions 运行生成。每日动态的最新采集时间见页面上方。界面更新不改变预测日期、核验记录或命中数。

### 切换与分享

打开公开网站、单文件网页或 dist/index.html，点击页首最右侧带地球图标的 Language 菜单切换。页面立即更新，已选主题、筛选、排序、收藏和投票保持不变。浏览器允许本地存储时会记住手动选择。离线文件的存储范围由浏览器决定，更换浏览器或移动文件后可能需要重选。

| 界面 | 参数 | 界面 | 参数 | 界面 | 参数 |
| --- | --- | --- | --- | --- | --- |
| 简体中文 | zh-CN | 繁體中文 | zh-TW | English | en |
| 日本語 | ja | 한국어 | ko | Español | es |
| Français | fr | Deutsch | de | Português | pt |

可在地址后加 `?lang=ja` 或 `?lang=es#people`。语言优先级为有效网址参数、手动选择、浏览器首选语言列表、英语。港澳台和 Hant 默认使用繁体，其他中文默认使用简体。西语、葡语等地区变体使用对应的通用译文。网址带有语言参数时，手动更改语言会同步更新参数。

### 译文与证据

- 导航、主题、筛选、档案页、评分说明、投票、提醒和日历文件提供九种界面语言。当前 41 条标题和 14 条已有核验或阶段性观察的说明均有相应译文，其他语言的核验说明为精简摘要。读者可在详情页展开中文编辑说明对照核验口径。
- 外部文章、每日动态标题及引用资料名称保留收录文字。繁体中文采用离线字形转换与常用术语校正。邮件正文沿用简体中文。离线文件不采集邮箱，下载提醒后由日历应用通知。所有日期沿用原始发布记录，提醒仍按北京时间计算。
- 搜索支持中文、译文标题和人物英文名。非中文 CSV 使用英语列名，标题及分类采用界面语言，带 _zh 的原始编辑字段保留中文。投票仍按原始档案编号和固定选项存储，语言选择只在本机保存。

### 维护与测试

`dist/i18n.js` 与网页一起分发，无需翻译接口。词表每行先写简体中文键，然后依次为英语、日语、韩语、西班牙语、法语、德语、葡萄牙语，各列用竖线分隔。页面保留原始节点和表单值，动态内容生成后再更新可见文字。原文链接、投票值和数据库不随语言切换变化。

新增或修订条目时，把新的中文标题加入 titleMap，有核验说明时把对应原文加入 words，检查繁体显示并补全七列译文。标题和证据按完整文本匹配，未匹配的新内容回退到中文，避免继续显示过期译文。运行下方浏览器测试检查词表完整性、页面宽度、离线访问和语言切换。主分支更新后，GitHub Actions 自动校验脚本、采集公开信息、构建多语言网页并发布至 GitHub Pages。

## 上线速查

- [公开网站](https://hahawanga.github.io/ai-horizon/)　[每日动态](https://hahawanga.github.io/ai-horizon/#daily)　[人物档案](https://hahawanga.github.io/ai-horizon/#people)　[预言复盘](https://hahawanga.github.io/ai-horizon/#review)
- [MIT 开源仓库](https://github.com/hahawanga/ai-horizon)　[每天更新和发布的运行记录](https://github.com/hahawanga/ai-horizon/actions/workflows/pages.yml)　[包含最近一次采集内容的单文件网页](https://hahawanga.github.io/ai-horizon/offline.html)

### A. 不自备服务器的公开版

GitHub Pages 托管公开文件，GitHub Actions 在临时环境中运行采集、测试和发布。当前公开站无需自行维护常驻主机。默认启用四个公开订阅源。X 和 Reddit 的授权搜索及微博导入仍保留在程序里。公开版没有加载这些平台的私有凭据。浏览器只保存本机投票和收藏，点击铃铛可下载日历文件。跨用户统计、邮箱订阅和自动发送邮件需要第 7 节的服务端。

```mermaid
flowchart TD
  A["北京时间每天 08:17"] --> D["运行测试并校验档案"]
  B["主分支更新或手动运行"] --> D
  D --> E["采集四个公开源"]
  E --> F["校验域名、日期和主题"]
  G["上次缓存的公开链接"] --> F
  F --> H["每日动态"]
  I["人工审核后的预言"] --> J["构建站点和离线文件"]
  H --> J
  J --> K["发布到 GitHub Pages"]
```

**首次部署到自己的 GitHub 账号**

1. 在仓库页面点 Fork，使用默认主分支 main。若从压缩包开始，将解压目录中的源码、.github/workflows/pages.yml、dist、data、docs、examples、tests 和 deploy 放到新仓库根目录。不要提交 runtime、数据库、邮箱或 .env 文件。
2. 在仓库 Settings → Pages → Build and deployment → Source 选择 GitHub Actions。项目页使用子路径，资源保持相对地址。复制项目时可以替换页面里的开源仓库链接。
3. 在 Actions 中启用该仓库的工作流，选择 Daily archive and Pages，点击 Run workflow，分支选 main。以后推送到 main 会自动测试和发布。
4. 等待 build 与 deploy 都显示成功，点部署环境给出的地址。对项目仓库通常为 `https://账号.github.io/仓库名/`。初次发布有缓存传播时间，先看运行记录再排查。
5. 验收首页的预言数与人物标签，打开“每日动态”核对北京时间和来源状态，点击标题查原文。切换浏览器后投票不会跨设备同步。页脚“下载离线版”提供本次发布时的静态快照。

**自动更新的具体范围**

| 数据 | 写入地点 | 更新时间与限制 |
|---|---|---|
| 已核验档案 | data/archive.json → dist/archive.js | 在审核人更新公开数据并推送后发布。使用网页投票不会自动改动结论或成功率 |
| 原文线索 | dist/daily.js | 每次构建读取 OpenAI、Google DeepMind、Sam Altman 和 Simon Willison 的当前订阅页，保留 90 天内、每源最多 10 条链接 |
| 复核提醒 | archive.py due | 日志列出过期仍未明确判定的预言，过期不会自动算作失败 |
| 降级缓存 | runtime/daily-public.json | Actions 仅缓存公开元数据，按域名、日期重新校验。缓存可被平台回收，不承担永久档案职责 |
| 私有候选 | 临时编辑库或自托管编辑库 | 云端运行结束后临时编辑库被释放。需长期留存完整候选时，使用本地或自托管采集库 |
| 互动数据 | 浏览器本地或独立服务端 | 不进入 Git、Pages、公开缓存或构建产物 |

每日动态以发文标题中的 AI 主题词筛选。标题、摘要或原文地址命中未来时态、预测及期限词时增加“预测线索”标识并优先显示。这属于候选提示，可能误判或漏采。只展示日期、来源、标题、原文链接和线索标记。受限平台的转述、自动摘要、API 原始响应都不会自动成为人物预测。主页的“更新于”是已核验档案的版本日，“每日动态”的采集时间单独显示。

**调整时间与排查**

- 工作流文件为 [.github/workflows/pages.yml](https://github.com/hahawanga/ai-horizon/blob/main/.github/workflows/pages.yml)。`17 0 * * *` 使用 UTC，对应北京时间每天 08:17。主分支推送和人工触发还会各跑一次。采用同一发布组，限制交叠发布。
- GitHub 的计划任务可能延迟。公开仓库连续 60 天没有活动，定时工作流可能被自动停用。到 Actions 中检查工作流状态，必要时点击 Enable workflow 并手动运行一次。详见 [GitHub 定时触发说明](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)。
- 采集失败时检查 Refresh dated primary sources 的各源结果。RSS / Atom 的瞬时异常等待 3 秒重试一次。Google DeepMind 返回无效订阅内容时另查 Google 官方博客的 DeepMind 专栏。常规 HTTP 客户端错误与限流不立即重试。其他来源继续刷新。旧链接在缓存可用时保留到超过显示期限，故障源标为“暂不可用”。可用数和更新时间以页面为准，工作流绿色不保证所有平台均返回内容。
- 构建失败不会发布失败版本。检查单元测试、数据字段、产物目录清单和 Pages 来源模式。部署权限只授予 deploy 作业。构建作业不保留 Git 写凭据，仅上传 dist。发布前将最新数据和前端内联为同一份首页，避免命中不同版本的脚本缓存。可在 GitHub 上回退有问题的提交后重新构建。
- 需要修改来源时，同步维护 data/feeds.json、daily.py 的 PUBLIC 域名清单与主题规则。采用新标签名或第三方源时先用样本测试，防止外域链接和非 AI 文章混入。

**怎样把一条动态变成正式预言**

按第 5、6 节在本地导入、批准或修订，确认运行命令时指向目标编辑库。用 `python archive.py export runtime/release.json` 导出。与 data/archive.json 比较，尤其检查是否误用了旧库。把确认的公开数据合入 data/archive.json，更新名录后使用新的临时数据库执行 `python archive.py --db runtime/review-new.db check`，确认没有覆盖他人的新增条目。把种子数据、名录与对应的生成脚本或构建产物提交 main。Actions 每次从仓库档案重建，单独修改 dist/archive.js 会被覆盖。

### B. 自托管互动版的部署步骤

若需要共享票数、留邮箱和发信，可以在自有 Linux 服务器运行完整网站。公开 Pages 版与该服务器彼此独立，浏览器同源请求默认访问当前站点，Pages 不会自动读取另一域名的票数。建议使用单独的 HTTPS 子域名作为互动站入口。以下示例适用于具备 systemd、Python 3.11 以上、Git 和 Nginx 的 Linux 主机。部署前先确认目标主机、备份现有配置，使用没有其他应用占用的端口及目录。

**第一步，安装程序。** 在目标主机上执行。示例假设采用新的安装目录和独立低权限服务账号。若系统的 Python 命令不同，请替换下列解释器名称。

```bash
sudo git clone https://github.com/hahawanga/ai-horizon.git /opt/ai-horizon
cd /opt/ai-horizon
sudo python3.11 -m venv .venv
sudo .venv/bin/python -m pip install gunicorn
id ai-horizon >/dev/null 2>&1 || sudo useradd --system --home-dir /var/lib/ai-horizon --shell /sbin/nologin ai-horizon
sudo install -d -m 0700 -o ai-horizon -g ai-horizon /var/lib/ai-horizon
sudo install -d -m 0700 /etc/ai-horizon
sudo -u ai-horizon .venv/bin/python -B -m unittest discover -s tests
```

**第二步，启动站点和定时采集。** 仓库的 deploy 目录包含四个单元文件。Web 进程仅监听本机 8765，互动数据库和每日数据放在 /var/lib/ai-horizon。采集进程单独写入 public/daily.js，使用独立 feeds.env 读取可选的社交平台授权。它不需要邮件凭据。

```bash
sudo install -m 0644 deploy/ai-horizon-* /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now ai-horizon-web.service ai-horizon-daily.timer
sudo systemctl start ai-horizon-daily.service
sudo systemctl list-timers ai-horizon-daily.timer
curl -fsS http://127.0.0.1:8765/ -o /dev/null
curl -fsS http://127.0.0.1:8765/daily.js | head -c 240
```

**第三步，公开访问。** 为独立子域名配置 DNS 指向目标主机，准备该域名的证书，在对应 HTTPS 虚拟主机中使用第 7.5 节的 Nginx 配置。先执行 `sudo nginx -t`，校验通过再执行 `sudo systemctl reload nginx`。将 /etc/ai-horizon/site.env 中的 PUBLIC_URL 设为实际 HTTPS 根地址并重新启动 Web 服务。通过外部浏览器确认首页、两台设备投票合计、原始链接和定时器正常工作。

**第四步，按需开通邮箱。** 仅需要投票时可跳过。使用 `sudoedit /etc/ai-horizon/site.env` 填写第 7.5 节的 PUBLIC_URL 和 SMTP 变量，每行一个 `键=值`，不写 export。将文件权限设为仅管理员可读，重启 Web 并启动邮件队列。使用真实可控邮箱做确认与退订验收。

```bash
sudo chmod 600 /etc/ai-horizon/site.env
sudo systemctl restart ai-horizon-web.service
sudo systemctl enable --now ai-horizon-mail.service
sudo journalctl -u ai-horizon-daily.service -n 30 --no-pager
sudo journalctl -u ai-horizon-mail.service -n 30 --no-pager
```

**第五步，更新与恢复。** 升级前记录已部署提交，按第 6.4 节的方法备份 /var/lib/ai-horizon 中的 SQLite 文件并限制访问。检出已审核的新提交并运行测试，确认 dist/archive.js 与公开档案同步。单元文件有变化则重新安装并 daemon-reload。重启 Web 和已启用的邮件服务。回滚时使用之前的代码版本，保留互动数据库和退订状态。自托管的候选库和公开代码库分别维护，不能用旧数据库直接覆盖新的已核验档案。服务异常时可继续访问公开 Pages 版。


## 1. 查找发言、复盘预测与订阅提醒

一个人说“明年 AI 能胜过任何人”，三年后再看，最重要的线索是他哪一天说的、“明年”是哪一年、说的“任何人”具体指什么。网站为每条判断保留独立记录，允许读者直接回到原文，按当时的措辞检查后来发生的事。

| 读者要查什么 | 使用方式 | 结果的含义 |
|---|---|---|
| 2027 年人们预言了什么变化 | 预测年份选 2027，再选主题 | 包含单年目标和覆盖 2027 年的时间区间 |
| 2025 年，谁谈过未来的就业 | 就业冲击 → 更多筛选 → 发布年份选 2025 | 只限定资料在哪一年发布 |
| 谁说过 AI 会导致灭绝 | 生存风险 → 搜索“灭绝” → 查看原文 | 把情景、风险警告与调查分开读 |
| 哪些说法该回头验证 | 核验状态选到期待核验，或命令行执行 due | 给出待查清单，过期不会自动判错 |
| 谁已经说中了哪些事 | 点击首页“4 条已实现”或预言复盘 → 已实现 | 点击条目查看原始发言、核验条件、证据日期和后续链接 |
| 一个科技人物说过哪些话 | 点击卡片署名或进入人物档案，搜索中英文姓名、别名或机构 | 列出站内该人物的所有收录发言，按发布时间倒序排列 |
| 查看自己的最新选择 | 更多筛选 → 我的投票 | 可按当前相信、不相信、已投票、未投票和已复核筛选 |
| 一条预言到期如何参与 | 点击铃铛，阅读日期，再选择日历或邮箱 | 有正式发信服务时支持邮箱确认，邮件可返回详情独立复核 |
| 想带走一份材料 | 更多筛选 → 导出筛选结果 CSV | 包含全部匹配记录及证据字段，和当前显示了几张卡片无关 |

本版收录 **41 条预言、30 份原始资料、8 类来源、16 位个人及 6 个机构或联合署名**。按原文链接统计资料量，一位作者的两篇原文算两份，同一文章拆成多条预言仍算一份。状态与站内顺序不代表可信度评分。选编样本不能用来推断全行业的意见分布。

### 1.1 现在可以用到什么程度

| 功能 | 已交付 | 限制 |
|---|---|---|
| 网站 | 响应式卡片和列表、时间轴、来源索引、组合过滤、原文、关联预言、收藏、复制、CSV | 本地收藏不跨设备，站点本身读取已审核快照 |
| 复盘 | 人物档案、成功率与样本数、已实现及其他状态筛选、证据链接 | 人工核验，选编样本仅供查阅 |
| 互动 | 相信度与结果判断独立投票，个人历史筛选、日历、邮箱订阅与退订 | 共享票数需运行服务，自动邮件需持续运行通知进程并配置 HTTPS 和 SMTP |
| 采集 | RSS、Atom、X 近期搜索、Reddit 社区搜索、微博授权 JSON 与通用 JSON 导入 | 仅 RSS 与 Atom 默认启用。社交平台权限和额度需由运营方提供 |
| 编辑 | SQLite 待审队列、表单、批准、驳回、修订、撤下、到期查询、变更日志 | 单编辑命令行工作流，不含多用户在线后台 |
| 交付 | 独立 HTML、GitHub Pages、含 WSGI 服务和邮件任务的程序包 | 公开版由 GitHub Actions 定时刷新，完整互动版需要部署后端 |

先体验可直接打开独立 HTML。Windows 用户解压程序包后可双击 `启动网站.cmd`，其他系统在项目根目录运行 `python server.py --open`。完整部署方法见第 7 节。

## 2. 为什么把读取与采集分开

读者查询时只加载已审核的公开资料。采集源的访问限制、网页临时不可用和某个令牌过期只会阻碍新数据进入待审库，旧版本仍可正常阅读。静态发布也让整站可以离线打开。

```mermaid
flowchart TD
  A["官网 RSS 与博客 Atom"] --> D["解析来源和原始时间"]
  B["授权 X 与 Reddit 接口"] --> D
  C["微博导出与手工 JSON"] --> E["原链接标准化和去重"]
  D --> F["预测关键词初筛"]
  F --> E
  E --> G["SQLite 待审队列"]
  G --> H{"编辑逐项对照原文"}
  H -->|不合格| I["驳回并记录原因"]
  H -->|通过| J["来源与预言事务入库"]
  J --> K["构建前进行全量校验"]
  K --> L["静态网站与离线文件"]
  J --> M["按观察日列出到期记录"]
  M --> N["补入核验证据或修订"]
  N --> K
```

| 模块 | 输入 | 输出与职责 |
|---|---|---|
| collectors.py | 可信配置、HTTP 响应或微博导出 | 解析链接、作者、原始时间和短摘要。对 Atom 仅有 updated 的资料留空发布时间 |
| archive.py · intake | 候选列表 | 按规范 URL 与现有资料、历史队列去重，单批事务写入 |
| archive.py · approve / change | 编辑表单、变更理由 | 写入来源和一至多条判断，校验外键、重复、关联与日期，失败回滚 |
| archive.py · snapshot / bundle | 已审核数据 | 生成公开数据脚本、独立 HTML，逐文件原子替换，不输出待审摘要或操作日志 |
| dist/i18n.js | 浏览器语言、手动选择、界面词表和预言译文 | 本地匹配译文并保留原始记录及筛选值 |
| dist/app.js | 静态档案、检索条件、浏览器本地收藏 | 计算年份覆盖与状态、排序和导出，不在浏览器调用社交平台 API |
| data/experts.json | 核实后的姓名、别名、所属类别、专业身份 | 审核时匹配规范署名，生成站内人物索引 |
| server.py · Community | 公开档案、同源请求、独立互动库 | 汇总投票、记录到期前的选择、校验订阅与退订 |
| server.py · tick | 已确认的到期订阅、当前公开证据、SMTP 配置 | 发出确认、到期或补充结果邮件，出错退避重试 |
| tests/ | 暂存数据库、合成响应、本地 HTML | 验证故障隔离、去重、数据完整性、可访问性相关交互和窄屏排版 |

## 3. 收录标准和时间语义

### 3.1 先确定谁说了什么

1. 找到本人文章、原帖、公司公告、采访方原始问答或研究首版。转发、剪辑和新闻标题先作为线索。无法确定原始链接或发布时间的材料留在待审区。
2. 优先收录大模型研发负责人、AI 研究者、科技企业领袖和专业技术作者。匿名跟帖与泛财经评论不入库。区分作者和发布账号，例如李开复是受访者，微博专访账号是刊发方。联合成果与机构声明独立列示。
3. 用一句话描述可以独立核验的判断，保留“可能”“最早”“如果”等限定。不同目标年份、指标、人群或场景分开建档。原文定位写段落标题、问答或时间码。
4. 受限制原帖只有可靠引文时，保留原帖 URL，并把另一条可复核链接填入 support，设置 indirect 为 true。只有截图、无原帖链接的线索不发。
5. 标题和摘要均为中文概述。Reddit 只收录身份能够核对的专业人士本人发言。本版收录 OpenAI 团队问答，并保留可定位到问答或具体评论的链接。个人观点与公司正式目标分别归档。

### 3.2 用两套日期建立索引

| 原文说法 | 保存方式 | 查询解释 |
|---|---|---|
| 2024 年 3 月 13 日说“明年” | published 为 2024-03-13，years 为 [2025,2025] | 发布时间与目标年份可单独筛选 |
| 2025 年 5 月说“未来 1 至 5 年” | years 为 [2026,2030]，when 保留原句的时间含义 | 选择窗口中任意一年都会命中 |
| 到 2029 年 | years 为 [2029,2029]，when 标明“到” | 2029 是观察节点，不能推断事件一定在当年发生 |
| 最快一两年，也可能晚很多 | 索引早期窗口，备注写明可更晚 | 到期核查该种早期情形，不能直接下证伪结论 |
| 未来几年、存在灭绝风险 | years 为 null，when 保留描述 | 放入未定年，不虚构截止日 |
| 推演中 2030 年出现极端结局 | type 为情景推演，保留前置假设和其他分支 | 事件年份不能解读为作者估计的实际发生概率 |

原文只标到月份时采用 YYYY-MM，不强行补 1 日。带时刻的记录在 time 写时区，未显示时区的原文需说明采用的依据。相对时间优先锚定可确认的发言日 spoken，否则用公开材料的发布日期。重述应尽量查找首次版本。跨时区记录以所标时区为准。

时间轴默认把跨年区间放在窗口末年，只展示一次。筛选特定预测年后，按该年呈现覆盖它的记录。按发布年查看时仍保留原预测窗口。原文中的非整年窗口采用年粒度索引，逐日核验以原文为准。

### 3.3 预言与后续证据分开

网站按北京时间处理到期日。优先展示人工结论。无年份且无核验结论时显示“无明确期限”。有 deadline 时以该日为准，其余以窗口末年最后一天为观察日。次日零点起，尚无结论的记录显示“到期待核验”，之前显示“追踪中”。对“最早”“至少”等表述，观察日只表示需要回看该说法，不能据此认定预测落空。

| 核验结论 | 最低证据要求 |
|---|---|
| 已实现 | 可核查证据覆盖事先声明的指标、范围、时限与主要条件 |
| 部分实现 | 有明确子项成立，其他关键部分证据仍不足 |
| 证据不足 | 缺少统一口径、可靠统计或可证伪标准 |
| 到期未实现 | 观察期已过，有可信证据显示未如期达到承诺的目标。仅仅没有找到证据不能判失败 |

例如，2025 年编程智能体可用已有产品记录支持，但企业整体产出显著改变还要看实际业务数据。因此同一份产品公告可以支持“具备某项能力”，对“企业产出已经改变”只能构成部分支持。调查分位数、假设分支和无法量化的主观判断不应简单计入个人命中率。

### 3.4 人物成功率的分母

成功率 = 已实现条数 ÷（已实现条数 + 到期未实现条数）。以某个人的全部收录记录计算，用户切换年份、搜索或筛选不会改变个人总成绩。包括有明确判据的个人产品预告，排除机构署名、研究调查、企业目标、机构预测、情景推演和概率预测。部分实现、证据不足、追踪中及待核验的记录不计分。没有可计分样本时显示“暂无可判定样本”，少于 5 条标注“小样本”。投票不改变编辑判定。

本期快照有 4 条已实现、2 条到期未实现、3 条部分实现、4 条证据不足，另有 28 条仍在追踪或无明确期限。共 6 条进入个人成功率。下表是这一批资料的计算示例，选编范围和解释方法都会影响比例。没有充分样本支持人物间的能力排名。

| 人物 | 已实现 / 可判定 | 成功率 | 复核边界 |
|---|---:|---:|---|
| Sam Altman | 2 / 3 | 66.7% | 计入科学洞见、2024 年内不会以 GPT-5 命名发布，以及 2025 年所有基准饱和。第三项按“所有”字面判未命中 |
| Kevin Weil | 1 / 1 | 100% | ChatGPT 主动开展工作及主动推送均有产品记录，按可用功能判定 |
| 李彦宏 | 1 / 1 | 100% | 原文未限期限，按已创建智能体数量达到数百万判定。规模不代表活跃度或商业价值 |
| Elon Musk | 0 / 1 | 0% | 特斯拉无人出租车未如期在 2020 年推出。后来的试运营不会改变当年的时限判断 |

每个可计分条目在详情里展示判据与证据。对于技术表述宽泛的条目，编辑采用的具体解释应与原意一同接受读者检验。记录依据发生变化时在编辑库执行修订、带理由留痕，构建并发布后网站重新计算。

## 4. 数据库及公共数据契约

入口为 archive.py，建表语句在 SCHEMA。首次运行从 data/archive.json 初始化，以后 SQLite 数据库为编辑工作副本。公开档案为 JSON 对象，含 asOf、profiles 字典、sources 字典、claims 数组。页面使用本地脚本加载，避免双击打开时发生跨域读取错误。

| 表 | 关键列和约束 | 用途 |
|---|---|---|
| inbox | id 主键、url_key 唯一、payload、status、fetched | 单份候选。状态仅允许 pending、approved、rejected |
| sources | id 主键、url_key 唯一、payload | 来源公共字段，一篇文献或原帖一条记录 |
| claims | id 主键、source 外键、payload、position 唯一 | 每条独立判断，排序位置用于默认选编顺序 |
| log | id 主键、action、item、reason、previous、current、at | 记录初始化、审核、驳回、修订与撤下，时刻采用 UTC |

数据库使用 JSON 文本保存可变字段，关系字段由 SQLite 约束。一次批准必须至少包含一条预言，提交来源、全部判断、队列状态和日志后执行全量一致性检查。检查失败时整次回滚，候选仍待审。标题在同一来源内不得重复，关联 ID 必须存在。删除被引用项前先修订引用方。

默认编辑库为 `runtime/editor-v2.db`，独立于第一版编辑库。升级先备份原库并导出用户新增资料，核对新名录、判定枚举与链接后重新导入，避免把旧版未筛选的来源带回公开站。首次初始化后修改种子文件不会自动覆写编辑库。维护姓名与专业身份时先检查本人主页等资料，更新 `data/experts.json` 中的 role、alias 与 group。可选组为“大模型与 AI”“科技企业领袖”“机构与联合研究”。曾用编号不能用于另一条预言，避免错配历史票和订阅。

### 4.1 审核表单

```json
{
  "inbox": 1,
  "sourceId": "loving-grace",
  "source": {
    "author": "Dario Amodei",
    "origin": "Anthropic · 个人文章",
    "channel": "个人博客",
    "published": "2024-10",
    "document": "Machines of Loving Grace",
    "url": "https://darioamodei.com/essay/machines-of-loving-grace"
  },
  "claims": [{
    "id": "early-powerful",
    "source": "loving-grace",
    "topic": "技术突破",
    "type": "个人预测",
    "years": [2026, 2026],
    "when": "最早可能在 2026 年，也可能晚得多",
    "title": "强大 AI 最早可能在 2026 年出现",
    "summary": "作者给出了最早可能的时间，也保留了较晚出现的可能。",
    "locate": "定义 powerful AI 之后的时间讨论。",
    "check": "逐项比对原文中的专家能力、自治工作和部署条件。",
    "related": ["powerful-ai"]
  }]
}
```

sourceId、claims[].id 使用小写字母开头的英文短标识，可含数字和连字符，最长 61 字符。表单中的 inbox 用实际待审序号。审核程序严格校验字段名，防止原始响应或访问令牌误入公开包。

| 对象 | 可选字段 | 约束 |
|---|---|---|
| source | spoken、time、note | 发言日不可晚于资料发布日期。时刻为含时区的展示文本 |
| source | indirect、support | 间接核对须填独立的 HTTPS 旁证链接 |
| claim | related | 其他预言的 ID 数组，不允许关联自身 |
| claim | deadline | YYYY-MM-DD，年份与 years 末年相同。由原文具体期限或可推导的观察日确定 |
| claim | evidence | 必填 date、label、url、note。若暂时只有观察数据，不填 verdict |
| evidence | verdict、extraLabel、extraUrl | 采用 3.3 中的四种结论。第二份证据必须同时有标签和链接，明确成败必须有区别于原文的后续依据 |

主题枚举为就业冲击、技术突破、生存风险、安全隐患、社会变革。性质枚举为风险预警、个人预测、机构预测、情景推演、产品预告、概率预测、研究调查、趋势外推、企业目标。来源枚举为前沿实验室、互联网公司、原始访谈、个人博客、研究机构、X、Reddit、微博。若增加主题，需同步调整前端主题和配色。

同一 URL 的不同跟踪参数会被合并，微博文章的 id 查询参数和有意义的片段保留。多个域名的转载、二次表述或同一人的不同账号仍需人工比对。当前不自动把相似观点合并。方案保留一个当前 evidence 对象，历次修订可在日志查阅。

## 5. 各来源的接入方法

### 5.1 官网和博客

`data/feeds.json` 中预置 OpenAI、Google DeepMind、Sam Altman、Simon Willison 四个公开源。程序按配置顺序读取，每次请求最多 4 MiB，超时时间为 12 秒，默认不跟随重定向。HTTP 响应须是有效 RSS 或 Atom，禁止含 DTD、实体声明的 XML。迁移后的订阅源需核对新地址再更新。

```bash
python archive.py fetch
python archive.py pending
```

默认规则在标题和前 600 字摘要中匹配中英文未来时态、预测、风险与年份。该规则只能筛选线索，可能命中回顾文章，也可能漏掉含蓄、视频、长帖后半段的预测。每次只处理源提供的当前一页，不能保证补齐历史。初始资料由人工对照网页整理，与订阅器是否在线无关。

### 5.2 X 和 Reddit

复制配置文件至 `runtime/feeds.local.json`，只将已有权限的连接器设为 `"enabled": true`。用运行服务的环境变量或密钥管理器提供令牌，不要将密钥填入 JSON、脚本、表单或发布物。 X 和 Reddit 的在线候选还需通过 archive.py 中的账号白名单。新增作者时同步调整查询、账号和名录，在批准表单中写入核实后的规范姓名。手工导入绕过线上关键词和账号初筛，批准时同样检查名录。

| 渠道 | 配置与运行环境 | 当前实现 |
|---|---|---|
| X | query 和 X_BEARER_TOKEN | 向近期搜索接口请求最多 50 条，展开 author_id、username、created_at，构造原帖链接。按需要调整作者及查询语法 |
| Reddit | community、query、REDDIT_ACCESS_TOKEN、REDDIT_USER_AGENT | OAuth 搜索指定社区最新帖子，每批最多 50 条。跳过已删除作者或内容。评论原链通过通用导入添加 |
| 微博 | 经授权导出的 statuses JSON | 将 idstr、created_at、text、user.screen_name 解析为候选。保留字符串 ID。微博长文和采访可直接按 URL 导入 |

```bash
python archive.py fetch --feeds runtime/feeds.local.json
python archive.py weibo runtime/weibo-export.json
python archive.py import examples/inbox.json
```

平台接口要求会变化。启用前核实 [X 搜索接口](https://docs.x.com/x-api/posts/search/introduction)、[Reddit 搜索接口](https://www.reddit.com/dev/api/#GET_search)、[Reddit 接入政策](https://support.reddithelp.com/hc/en-us/articles/42728983564564-Responsible-Builder-Policy) 和 [微博开放平台](https://open.weibo.com/cli)。Reddit 使用前先确认已取得所需许可。本程序不替用户申请权限，不自动续签令牌，不采集登录 Cookie。微博解析器接受相应字段结构的授权导出，不承诺兼容所有客户端的默认导出格式。

### 5.3 录入与抽查示例

解压后在项目根目录使用 Python 3.11 或以上版本。下文的 python 在部分系统上对应 python3。先用独立库跑通下面一组命令，默认库和网站均不会改变。

```bash
python archive.py --db runtime/demo.db import examples/inbox.json
python archive.py --db runtime/demo.db pending
python archive.py --db runtime/demo.db draft 1 runtime/draft.json
python archive.py --db runtime/demo.db approve examples/approved.json --reason "本人文章，保留月份与最早时间的限制"
python archive.py --db runtime/demo.db check
```

全新的示例库会从 30 份资料、41 条预言增加到 31 份资料、42 条预言。再次导入同一资料应新增 0 条。正式工作时省略 --db 参数即可使用 runtime/editor-v2.db。通用导入采用 UTF-8 JSON 数组，参看 examples/inbox.json。表单中的年份窗口、主张、定位和核验依据须由编辑核对后填写，草稿不会自动获批。

若候选不合格，使用 `python archive.py reject 7 --reason "发言方不明"`，把 7 替换为真实编号。同一规范链接被拒后不会因下次重新抓取重复出现。若要重新研究已拒记录，目前需先在独立库验证，再由维护人员留痕处理。

## 6. 到期复核、修订与发布

### 6.1 编辑日常操作

```bash
python archive.py due
python archive.py edit single-human runtime/review.json
```

第一条列出已过观察日且尚未明确判定的项目，包括部分实现和证据不足。第二条命令会把对应预言导出为可编辑的 JSON。对照原文和后续独立资料后，可在该对象内更新 evidence，写清证据日期、出处、测量范围与结论。没有可靠证据时保持待核验。可参考种子数据中的 ai-workforce 与 junior-jobs，前者有部分结论，后者只添加了阶段观察。

```bash
python archive.py revise runtime/review.json --reason "补录新证据与核对方法"
python archive.py log
python archive.py check
python archive.py export runtime/release.json
python archive.py build --html runtime/AI末日预言录.html
```

revise 会记录上一版和当前版，ID 与来源不可变。撤下使用 `python archive.py withdraw 预言ID --reason "具体撤下原因"`。若这是最后一条关联预言，同时移除该来源的公开记录。撤下后需要重新构建并重新发布。已经分发出去的旧离线文件无法远程收回。

### 6.2 发布边界

| 命令 | 产生的结果 | 对网站的影响 |
|---|---|---|
| init / check | 初始化或完整性检查 | 不改变已发布页面 |
| fetch / import / weibo | 待审候选 | 无直接影响 |
| approve / reject / revise / withdraw | 更新编辑库并记录理由 | 需构建后才反映到静态文件 |
| export | 已审核 JSON | 适合版本比对，不能替代数据库备份 |
| build | 重建 dist/archive.js，可附加一份独立 HTML | 更新本地目录。已托管版本仍需发布 |

构建时数据库按事务读取，单个文件先写同目录临时文件再替换。网站不依赖外部字体、CDN、跟踪脚本或云数据库。独立 HTML 内联样式、底图、图标与数据，适合离线归档。原文跳转仍需要外网。更新日期反映最近一次公开内容操作，反复执行 build 不会把旧资料伪装成当天新增。

仅提供只读档案和本地投票时，可直接发布 dist 下的八个文件，另可构建 offline.html。共享投票与邮件需同时提供第 7 节的接口。压缩包根目录、runtime、编辑数据库、测试样本和凭证不应暴露给 Web 服务器。可将每批输出放在独立版本目录，先验证预览，再切换服务器站点根目录。建议 index.html 和 archive.js 使用协商缓存，避免新版页面混用旧数据。准备对外开放前应复核平台转载规则、过期内容处理与个人信息范围。

### 6.3 可选的本地候选采集

GitHub Pages 已配置定时更新。以下任务仅用于独立的本地候选库。自托管部署已启用 daily.timer 时无须重复添加。以下为 Linux cron 示例，假设站点位于 /opt/ai-horizon，已执行 init，所用 Python 为 3.11 以上。按服务器时区每天 08:15 获取候选。此处只展示配置，没有在本机安装定时任务。

```cron
15 8 * * * cd /opt/ai-horizon && /usr/bin/python3 archive.py fetch >> runtime/fetch.log 2>&1
```

Windows 可在任务计划程序选择本机 Python 解释器，参数填 `archive.py fetch`，起始目录设为解压目录。令牌应配置在运行任务的账号环境中。次日先处理上次失败的来源，再查看待审积压。定时任务只获取候选，避免自动发布未经检查的内容。

### 6.4 故障、数据保护与回滚

| 现象 | 定位和处理 |
|---|---|
| 返回 2 或部分源超时 | 检查失败来源、网络连通性和订阅地址。其他成功来源已独立提交。稍后重试会按链接去重 |
| 401、403 | 核对应用授权、令牌有效期和访问范围，恢复前关闭对应源 |
| 429 | 按平台限额等待，降低抓取频率。限流响应不自动重试 |
| 已抓取但没有新增 | 查看当前页是否存在关键词及是否已入队。按 URL 检查跟踪参数和草稿 |
| 只有 updated 没有 published | 手工打开正文，找到初次发布时间后再批准 |
| 原文失效或作者改口 | 追加更正说明、关联新原文。无法确认来源时撤下相关预言，重新构建 |
| 审核后网页仍显示旧版 | 核对 --db 是否一致，确认执行 build、部署正确目录并刷新静态缓存 |
| 无法撤下被引用条目 | 先修订其余预言的 related 数组，再执行撤下 |
| 收藏丢失 | 检查浏览器、文件位置、隐私模式或本地存储权限。重要档案导出 CSV 留存 |

每次正式发布前执行 check、export，并保存数据库备份。示例使用 SQLite 备份接口取得一致副本，输出文件名包含时间。备份另存受控位置，定期验证恢复。

```bash
python -c "import sqlite3,datetime; a=sqlite3.connect('runtime/editor-v2.db'); b=sqlite3.connect('runtime/editor-'+datetime.datetime.now().strftime('%Y%m%d-%H%M%S')+'.db'); a.backup(b); b.close(); a.close()"
python archive.py --db runtime/备份文件名.db check
```

恢复时先用 --db 指向备份检查并重建快照，保留故障库供比对。若仅网页发布有误，优先切回上一批完整静态文件。发布目录与采集配置分开控制访问。候选含短摘要与账号名，撤下并不清除私有队列和历史日志，运营方应按来源要求单独设置保留期和删除流程。

## 7. 投票、订阅与结果通知

### 7.1 从一条预言开始

解压后在根目录执行 `python server.py --open`。Windows 安装 Python 3.11 以上版本后也可以双击 `启动网站.cmd`。默认只监听本机 127.0.0.1 的 8765 端口，关闭进程后网站和定时检查一起停止。端口被占用时可以执行 `python server.py --port 8766 --open`。

| 打开方式 | 相信 / 不相信、到期个人复核 | 到期提醒 |
|---|---|---|
| 单文件 HTML 或直接打开 dist/index.html | 当前浏览器本地记录，卡片显示“仅本机” | 下载 ICS，导入日历。可预览示例邮件，页面不收集邮箱 |
| 运行 server.py，未配置 SMTP | 同一服务内共享票数，刷新或投票时同步 | 下载 ICS，不接收订阅 |
| 持续运行的服务、HTTPS 和已配置的 SMTP | 共享投票和结果复核 | 勾选同意、提交邮箱、邮件中确认，到点后收取结果，可退订 |

以“AI 或将取代一半的初级白领岗位”为例。读者先选择“相信”或“不相信”，也可跳过投票单独订阅。点卡片的铃铛或展开详情，查看推算日期。访谈发表于 2025 年 5 月 28 日，观察窗口为一至五年，复核日取 2030 年 5 月 28 日。按北京时间，5 月 29 日零点开始接受结果判断，当天 09:00 起发出提醒。日历事件采用等价的 01:00 UTC，日历软件可能按当地时区显示。

订阅按每条预言分别征得同意，确认链接自申请起 24 小时内有效。邮件给出预言标题、作者与发布日期、原文、时间范围、该浏览器到期前的选择、当期核验进展和详情链接。点进详情可以选择“实现了”“部分实现”“未实现”“不确定”。读者可以不同意编辑的结论。未配置日历通知权限时，单纯下载日历文件不会主动弹窗。

### 7.2 数据流与边界

```mermaid
flowchart TD
  A["预言详情"] --> B{"服务可用"}
  B -->|否| C["本地选择与日历"]
  B -->|是| D["同源请求"]
  D --> E["投票与个人复核"]
  D --> F["邮箱确认请求"]
  E --> G["互动数据库"]
  F --> G
  G --> H["通知进程"]
  I["已审核公开档案"] --> H
  H --> J["邮件服务"]
  J --> K["确认、复核或退订链接"]
  K --> A
```

浏览器在页面加载时请求服务状态。失败时回到本机模式，已显示的本地票不会自动上传或合并到服务端。连接成功后，投票失败会显示错误，避免把没写入的选择显示为已提交。更换浏览器、无痕窗口或清空存储会产生新标识。一个浏览器标识在每条预言的每类投票上占一票，修改时覆盖旧值。共享设备会共用此标识。系统没有核验真实身份，票数只反映自愿参与者。

“相信”展示当前意见，允许到期后修改。用于邮件的历史选择在观察期结束或编辑提前给出明确结论时停止更新。邮件以发起订阅时的浏览器为准。用另一台设备打开邮件时，仍能看到信中的历史选择，在页面提交的复核票会归到新设备。收藏、日历文件和服务端投票各自独立。

| 数据表 | 最小唯一范围 | 内容和用途 |
|---|---|---|
| votes | claim、visitor、poll | 当前选项 choice 和变更时间 changed。belief 与 review 各有一行 |
| original_vote | visitor、claim | 保存到期前最后一次合格选择，避免后来改票篡改邮件里的历史意见 |
| subs | token 主键，claim 加 email 唯一 | 小写邮箱、浏览器标识摘要、预言编号、创建时间、状态、重试时间、失败次数和通知时间 |
| limits | 请求来源或邮箱相关键的摘要 | 按时间窗口计数，限制写入和订阅频率 |

编辑库和互动库分开。默认互动库为 `runtime/community.db`。订阅链接持有者可以确认或退订对应条目，链接应当视作私密信息。浏览器标识为 16 字节随机数，服务端保存其 SHA-256 摘要。邮箱与订阅凭据为可读字段，服务器应限制账号、目录及备份的访问权限，并使用加密存储。导出和公开 API 均不返回邮箱清单、其他读者的标识或订阅凭据。不要把请求体、邮箱、完整邮件或链接写入访问日志。

### 7.3 接口契约

统一入口 `POST /api/community`，同源请求带 `Content-Type: application/json` 与 `X-Archive-Request: 1`。请求体上限 4096 字节。每次传 action 以及当前浏览器 visitor。客户端生成 32 位十六进制字符串。以下为一条投票请求的结构示例。

```json
{
  "action": "vote",
  "visitor": "0123456789abcdef0123456789abcdef",
  "id": "junior-jobs",
  "poll": "belief",
  "choice": "yes"
}
```

| action | 其他输入 | 成功响应或约束 |
|---|---|---|
| state | 无 | totals、是否开放邮箱订阅的 mail、服务器北京时间日期 today |
| vote | id、poll、choice | belief 取 yes 或 no。review 取 met、part、miss、unsure。到期或已明确判定后才开放 review。返回全站聚合 totals |
| subscribe | id、email、consent 为布尔真 | 仅接受未来且尚未明确判定的条目。新订阅入队，已有订阅不重复发信，统一返回受理提示 |
| confirm | token | 有效确认后返回提示和预言 id，重复确认不会再新建订阅 |
| unsubscribe | token | 删除该条订阅中的邮箱和凭据，其他预言的订阅和匿名投票保留 |

`totals[预言编号][投票类型]` 下是选项数量与当前浏览器的 mine，未投选项可缺省为零。成功返回 HTTP 200。输入错误或频率超限返回 400，未开放路径返回 404，内部异常返回 503。页面地址中 `#claim/编号` 用于直达预言，`#confirm/凭据` 和 `#unsubscribe/凭据` 只展示操作按钮，需读者点击才改变状态。缺少有效服务时不能完成邮件确认。

### 7.4 发送状态与隐私期限

```mermaid
stateDiagram-v2
    [*] --> queued
    queued --> pending: 确认邮件已提交
    pending --> active: 24 小时内确认
    pending --> [*]: 超时清除
    active --> done: 到期并有明确结果
    active --> waiting: 到期仍无定论
    waiting --> done: 一年内补齐结论
    waiting --> [*]: 等待满 365 天
    done --> [*]: 最终邮件发出满 30 天
```

- 程序每 30 秒检查一次，按上海时区计算截止日，非精确日期取观察窗口末年 12 月 31 日。无日期的条目不接受订阅。绑定的是预言编号，后续修改观察日会影响尚未发送的服务端通知，已下载的日历不会跟随修改。
- 预言提前实现时，已确认订阅仍在约定日期发送结果。非最终状态会随信说明，后续 365 天内首次补入明确结论会再发一次。已发最终结果后，后续重判不自动重复通知。下线预言在处理队列时跳过，清理其待发订阅。
- 发送前先锁定任务 10 分钟。邮件服务拒绝连接时，从 60 秒起指数退避，最长 6 小时。单轮最多 50 封成功邮件。进程崩溃后过期锁可被恢复。SMTP 接收和数据库写回分两步执行，极端情况下可能重复送达。退订无法撤回已经交给邮件服务的邮件。
- 清理随通知进程运行。未确认或未能寄出确认信的申请最多保留 24 小时，确认后保留到约定的结果通知，长期预言可能跨多年。发出最终邮件后留存 30 天，等候后续结论最长保留 365 天。退订会立即移除当前订阅行。已确认但持续寄送失败的任务会重试，运营人员需要监控、处理永久退信及停运时的数据清理。匿名投票长期保留，不随退订删除。备份应独立轮换。
- 写操作按来源地址每分钟 180 次，提交订阅另限每地址每小时 20 次、每邮箱每小时 6 次。反向代理后的来源可能是同一个代理地址，正式环境需在可信网关按实际来源限制请求。不要信任来自任意客户端的地址转发头。

### 7.5 部署和运行

使用同一个 HTTPS 域名的根路径对外提供页面和接口。程序只读取进程环境变量，不自动加载 .env 文件。配置应交给服务管理器或密钥管理器，重启 Web 与通知进程后生效。

| 环境变量 | 示例或默认值 | 说明 |
|---|---|---|
| PUBLIC_URL | https://forecast.example.com | 实际外部地址，仅含 HTTPS 协议与主机，可带端口。影响域名校验和信中所有链接 |
| SMTP_HOST | smtp.example.com | 发信服务主机 |
| SMTP_USER、SMTP_PASSWORD | 由邮件服务商提供 | 登录名与发信授权凭据，不进入代码或浏览器 |
| SMTP_FROM | notify@example.com | 服务商允许的发件人地址 |
| SMTP_MODE、SMTP_PORT | starttls、587 | 也可设为 ssl 与 465。证书校验开启 |
| COMMUNITY_DB | runtime/community.db | 生产时建议指向固定数据卷的绝对路径，Web 与通知进程共用同一库 |

缺少域名、发信主机、登录名、凭据或发件地址时，界面保留日历功能。配置齐全仅说明订阅入口可用，实际投递还要核对证书、发件权限、退信和收件箱。首次上线先用运营者可控的地址确认完整流程。测试用模拟邮箱不会验证真实投递能力。

**小规模本机运行**　`python server.py` 使用标准库开发服务器，配置完邮件时会同时启动后台线程。请勿将开发服务器直接暴露到公网。

**生产示例**　Linux 可用虚拟环境安装可选 WSGI 服务器，按下列示例将 Web 与通知任务分别作为两个常驻进程管理。两者须读取同一次发布的 dist/archive.js，使用同一份环境配置、可持久化互动库和准确的系统时间。发布切换目录时同步更新两者。生产实例另需配置 HTTPS、域名、进程自动重启、监控与备份。

```bash
python -m pip install gunicorn
gunicorn --bind 127.0.0.1:8765 --workers 2 'server:create_app()'
```

在另一个受管理的进程中运行下列命令。若已有计划任务执行 `python server.py once`，可直接用它周期检查队列，避免重复调度。

```bash
python server.py worker
```

下面为已有 HTTPS 站点的 Nginx 代理片段。开发工程目录、runtime、凭据和数据库都不映射到静态路径。若有其他业务，请为本站使用独立域名并检查代理路由。

```nginx
location / {
    proxy_pass http://127.0.0.1:8765;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Proto $scheme;
    client_max_body_size 4k;
}
```

**运行检查**　新浏览器打开首页，应出现共享票数。勾选同意提交后，依次检查邮件是否进入队列、确认后是否进入 active、到期证据是否已重新构建、设备访问邮件链接能否看到复核选项。查排队数量时只读分组计数，避免输出收件地址。

```bash
python -c "import os,sqlite3; db=sqlite3.connect(os.environ.get('COMMUNITY_DB','runtime/community.db')); print(db.execute('SELECT state, COUNT(*), MAX(failures) FROM subs GROUP BY state').fetchall()); db.close()"
```

若接口显示“仅本机”，检查是否直接打开了 HTML、`POST /api/community` 是否被静态托管拦截、是否配置了与浏览器地址不同的 PUBLIC_URL。若提交成功但没有邮件，检查通知进程、SMTP 日志中的错误类型、系统时间和垃圾邮件箱。恢复互动数据库之前应暂停通知任务，先核对历史退订和已发送状态，避免恢复已删除的邮箱或重复通知。

## 8. 测试与验收

```bash
python -m unittest discover -s tests -v
python archive.py check
python archive.py build --html runtime/preview.html
```

Python 测试用临时数据库。故障隔离用例主动模拟一次超时，看到测试数据源失败日志且最后为 OK 符合预期。浏览器回归测试可选，需 Node.js、Playwright 以及可供它使用的 Chromium。可用 PLAYWRIGHT_MODULE 与 CHROME_PATH 指定本机路径。

```bash
node tests/ui.cjs
node tests/ui.cjs runtime/preview.html
node tests/languages.cjs
node tests/languages.cjs runtime/preview.html
python tests/run_live.py
```

| 验收项 | 本版验证情况 |
|---|---|
| 初始档案校验 | 通过 41 条记录的 ID、来源、时间、关联和证据字段检查 |
| 27 项 Python 用例 | 覆盖重复导入、候选隔离、事务回滚、无效字段、原链规范化、RSS 与 Atom 解析、三类社交数据解析、单源失败、重试、主题、缓存、链接过滤、导出、引用约束、名录、投票、订阅、时间边界、退订和请求校验 |
| 桌面和窄屏 | 检查 320、360、390、768、1024、1280、1440 像素宽度下的页面横向溢出。目录版和离线版均完成浏览器交互测试 |
| 采集器联网 | GitHub Actions 已完成四个公开源的在线采集和 Pages 部署。单源可用性会变化。社交平台接口未用真实凭据联调 |
| 来源复核 | 两个受限 X 原帖与特斯拉视频按间接印证标注。原链和旁证分开，遇到登录限制时可查旁证 |
| 互动联调 | 两个独立 Chromium 浏览器会话连接同一本机服务，验证改票后合计、邮箱确认、模拟到期、独立复核和退订。邮件由测试回调接收，未向真实用户发信 |
| 邮件和部署边界 | GitHub Pages 已发布并验证。Linux 互动版附部署步骤和单元文件，未在指定主机安装。未使用真实 SMTP 账号验证投递 |

## 9. 后续扩展

1. **先解决漏采和改口追踪。** 给各来源增加游标、分页、条件请求和有限重试。为同一原文建立多版本表，记录每次发现时间、文本变化及可见性，便于识别时间表后移。当前按链接去重，不会自动发现原文被改写。
2. **为多人审核增加服务端。** 保留现有公开 JSON 契约，将编辑库迁至 PostgreSQL，加入编辑、复核和发布权限，版本号防止覆盖。候选接口按状态分页，批准接口在同一事务中提交来源、判断和日志。
3. **增加证据历史。** 将单个 evidence 扩成一对多时间线，保留从阶段观察到结论改变的理由。模型可协助抽取候选日期和条件，需附原文定位并经人工复核。
4. **按规模改造检索。** 本版在浏览器内对全部记录做一次扫描。若首屏资源和交互延迟明显上升，再将搜索、区间过滤与分页移至服务端。先测量低端手机的加载时间和筛选延迟，再决定是否引入独立搜索引擎。

## 10. 原始资料抽查入口

下表选取不同类型的材料说明编辑口径。完整链接、旁证及每条预言的原文定位均在网站详情、CSV 和 data/archive.json 中。

| 资料 | 发布日期 | 核对重点 |
|---|---|---|
| [OpenAI · Introducing Superalignment](https://openai.com/index/introducing-superalignment/) | 2023-07-05 | 超级智能的时间判断与未设时限的灭绝风险要分开 |
| [研究者调查首版](https://arxiv.org/abs/2401.02843v1) | 2024-01-05 | 区分受访者占比、个人概率和时间分布 |
| [马斯克 X 原帖](https://x.com/elonmusk/status/1767738797276451090) · [当日引文](https://www.businesstoday.in/tech-today/story/ai-will-be-smarter-than-entire-humanity-by-2029-says-elon-musk-while-responding-to-a-joe-rogan-podcast-clip-421287-2024-03-13) | 2024-03-13 | 区分下一年与 2029 年两项判断，原帖受访问限制 |
| [AI 2027 竞速分支](https://ai-2027.com/race) · [放缓分支](https://ai-2027.com/slowdown) | 2025-04-03 | 同一报告的不同情景，保留条件 |
| [Axios 对 Amodei 的采访](https://www.axios.com/2025/05/28/ai-jobs-white-collar-unemployment-anthropic) | 2025-05-28 | 初级白领岗位、1 至 5 年、可能性 |
| [Amazon 公开员工信](https://www.aboutamazon.com/news/company-news/amazon-ceo-andy-jassy-on-generative-ai) | 2025-06-17 | 公司职员与全体雇员统计口径不同 |
| [李开复微博专访](https://weibo.com/ttarticle/p/show?id=2309405199953533731150) | 2025-08-15 | 受访者、采访账号与发布日分别核对 |
| [Simon Willison 的年度预测](https://simonwillison.net/2026/Jan/8/llm-predictions-for-2026/) | 2026-01-08 | 播客不同时间码对应不同期限 |
| [OpenAI 团队 Reddit 问答](https://www.reddit.com/r/ChatGPT/comments/1ggixzy/ama_with_openais_sam_altman_kevin_weil_srinivas/) | 2024-10-31 | 区别专业人士的回答与提问者的说法 |

### 10.1 本期进入成功率的六条记录

| 条目 | 原始发言 | 后续核验资料 | 编辑结论 |
|---|---|---|---|
| AI 系统能在科学研究中提出新见解 | [Sam Altman · 2025-06-10](https://blog.samaltman.com/the-gentle-singularity) · [旁证](https://blog.samaltman.com/archive) | [OpenAI · 理论物理研究报告 · 2026-02-13](https://openai.com/index/new-result-theoretical-physics/) · [研究团队 · 论文与版本记录](https://arxiv.org/abs/2602.12176) | 已实现 |
| 各行业创建的智能体数量将达数百万 | [李彦宏 · 2024-06-18](https://home.baidu.com/home/index/news_detail/id/17997) | [微软 2025 财年第四季度业绩会实录 · 2025-07-30](https://www.microsoft.com/en-us/investor/events/fy-2025/earnings-fy-2025-q4) | 已实现 |
| 2025 年所有基准测试都会趋于饱和 | [Sam Altman · 2024-10-31](https://www.reddit.com/r/ChatGPT/comments/1ggixzy/ama_with_openais_sam_altman_kevin_weil_srinivas/) · [旁证](https://www.hpcwire.com/aiwire/2024/10/31/sam-altman-says-no-gpt-5-this-year-in-reddit-ama/) | [OpenAI · GPT-5.2 评测表 · 2025-12-11](https://openai.com/index/introducing-gpt-5-2/) · [ARC Prize · 2025 年度结果](https://arcprize.org/blog/arc-prize-2025-results-analysis) | 到期未实现 |
| 主动执行任务、主动联系用户会成为 ChatGPT 的重点 | [Kevin Weil · 2024-10-31](https://www.reddit.com/r/ChatGPT/comments/1ggixzy/comment/luq8qrr/) · [旁证](https://www.hpcwire.com/aiwire/2024/10/31/sam-altman-says-no-gpt-5-this-year-in-reddit-ama/) | [OpenAI · ChatGPT Pulse 发布说明 · 2025-09-25](https://openai.com/index/introducing-chatgpt-pulse/) · [OpenAI · ChatGPT agent](https://openai.com/index/introducing-chatgpt-agent/) | 已实现 |
| 特斯拉将在美国部分地区推出无人驾驶出租车服务 | [Elon Musk · 2019-04-22](https://www.youtube.com/watch?v=Ucp0TTmvqOE) · [旁证](https://finance.yahoo.com/news/elon-musk-teslas-self-driving-111754776.html) | [Tesla · 2025 年第二季度 10-Q · 2025-07-24](https://www.sec.gov/Archives/edgar/data/1318605/000162828025035806/tsla-20250630.htm) · [路透社 · 奥斯汀试运营报道](https://www.reuters.com/business/autos-transportation/tesla-tiptoes-into-long-promised-robotaxi-service-2025-06-22/) | 到期未实现 |
| OpenAI 当年不会发布名为 GPT-5 的模型 | [Sam Altman · 2024-10-31](https://www.reddit.com/r/ChatGPT/comments/1ggixzy/comment/luq96qs/) · [旁证](https://www.hpcwire.com/aiwire/2024/10/31/sam-altman-says-no-gpt-5-this-year-in-reddit-ama/) | [OpenAI · Introducing GPT-5 · 2025-08-07](https://openai.com/index/introducing-gpt-5/) | 已实现 |
