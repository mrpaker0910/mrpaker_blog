# 个人博客 · Hugo 版

一个纯静态的个人博客站点。文章是 Markdown 文件，Hugo 把它们编译成 HTML，部署出去就完事了。
没有数据库、没有后台、没有需要定期升级的插件。

---

## 一、先跑起来

Hugo 已经装在这台机器上了（v0.172.3 extended）。**新开一个终端**，进入这个目录：

```bash
cd hugo-blog
hugo server -D          # 打开 http://localhost:1313
```

- `-D` 表示连草稿（`draft = true`）一起显示。正式构建不要带这个参数。
- 保存任何文件，浏览器会自动刷新。
- 按 `Ctrl + C` 停止。

想生成可以上传的静态文件：

```bash
hugo --minify           # 产物在 public/ 目录
```

---

## 二、写一篇新文章

一条命令创建草稿：

```bash
hugo new content posts/我的新文章.md
```

会按 `archetypes/default.md` 生成这样的文件头：

```toml
+++
title = "我的新文章"
date = 2026-12-17T10:30:00+08:00
draft = true
tags = []
description = ""
+++
```

| 字段 | 作用 |
| --- | --- |
| `title` | 文章标题，显示在页面和列表里 |
| `date` | 发布时间，决定排序；列表页显示为 `2026.12.17` |
| `draft` | `true` 时只在 `hugo server -D` 里可见，不会被构建 |
| `tags` | 标签数组，会自动生成 `/tags/标签名/` 页面和筛选入口 |
| `categories` | 板块数组，一般只写一个，如 `["database"]`；决定它归在哪个栏目，见下面「给文章选板块」 |
| `description` | 列表页摘要，也用作 SEO 描述；不填则自动截取正文前段 |
| `cover` | 可选。卡片封面图，写 `/images/foo.jpg` 或站外完整地址；不填则用标题首字生成渐变色块 |
| `featured` | 可选。`true` 时这张卡片排在「推荐」标签的第一位，并且优先成为首页大卡 |

### 给文章选板块

板块就是「这篇文章属于哪个栏目」，一篇只归一个。全站有哪些板块由 `data/sections.yaml` 决定，现在给了五个：

| key | 显示名 | 收什么 |
| --- | --- | --- |
| `database` | 数据库 | KingbaseES、备份恢复、高可用、SQL 调优 |
| `ops` | 运维 | Linux、监控告警、部署发布、脚本 |
| `dev` | 开发 | 编程语言、工具链、工程实践 |
| `debug` | 排错 | 故障复盘、问题定位过程 |
| `notes` | 随笔 | 读书笔记、零散想法 |

写文章时在 front matter 里加一行就够了：

```toml
categories = ["database"]
```

想改板块的名字、简介、配色，或者加一个自己的板块，只改 `data/sections.yaml` 这一个文件，模板和 `hugo.toml` 都不用动：

```yaml
- key: security      # 网址里的短名，用了之后别再改
  name: 安全          # 网页上显示的中文名
  desc: 漏洞、加固和权限那些事
  c: 5               # 颜色编号 0-5，对应封面那六套渐变
```

两个要注意的地方：

- 板块页地址是 `/categories/database/`，由 key 生成，所以 key 一改旧的链接就断了。
- 没有文章的板块只在「板块」总览页里灰着显示，首页和侧栏不会出现，避免点进去是空页面。

没写 `categories` 的文章不会出现在任何板块里，卡片封面会退回去显示第一个标签。

正文就是普通 Markdown：

```markdown
正文第一段会被列表页当作摘要，所以尽量一句话说清这篇在讲什么。

## 二级标题（会自动进右侧目录）

- 列表、**加粗**、`行内代码`、[链接](https://example.com)
- 引用用 `>` 开头

> 一句想强调的话。

代码块用三个反引号围起来，第一行后面跟语言名，比如 bash、python、js。
```

> 标题从 `##` 开始写，`#` 留给文章自己的标题。目录只收录 `##` 和 `###`。

写完了把 `draft` 改成 `false`，或者直接删掉这一行。

### 不想开终端：在浏览器里写

仓库根目录有个 `.pages.yml`，配好了 [Pages CMS](https://app.pagescms.org)——一个只读写 GitHub 仓库的在线编辑器，不用服务器、不用数据库，保存就是一次提交。

第一次用：

1. 打开 <https://app.pagescms.org>，用 GitHub 账号登录。
2. 按提示安装 GitHub App，仓库权限**只勾 `mrpaker_blog` 这一个**。
3. 在项目列表里打开 `mrpaker_blog`。

之后就有三个入口：

| 入口 | 能改什么 |
| --- | --- |
| 文章 | 新建/编辑 `content/posts/*.md`，带标题、时间、摘要、标签、草稿开关 |
| 关于页 | `content/about.md` |
| Media | 上传图片到 `static/images/` |

点 **Save** 后会提交到 `main`，Actions 自动构建，一分钟左右线上就更新。手机浏览器也能用。

几个约定：

- 文章的 front matter 是 **TOML**（`+++` 包裹），不是 YAML。`.pages.yml` 里已经用 `format: toml-frontmatter` 声明过，正常填表不用管，但**不要手动把 `+++` 改成 `---`**（Hugo 两种都认，混用容易看花眼）。
- 「网址短名」决定文章链接：填 `hello-blog` 就是 `/posts/hello-blog/`；留空则用文件名。中文标题生成的中文文件名会让网址变成一长串 `%E4%B8...`，介意就填个英文短名。
- 插图直接在正文里上传，会存到 `static/images/`，写进正文的路径是 `/images/xxx.jpg`；`layouts/_default/_markup/render-image.html` 会自动补上 `/mrpaker_blog/` 前缀，所以子路径部署也不会 404。
- 编辑已有文章时，**「发布时间」是日期选择器**，改之前先确认时间没被改成今天。
- `.pages.yml` 不要随手改，改错了整站编辑界面会打不开。

---

## 三、放图片

两种方式，选一种：

1. **集中放**：图片丢进 `static/images/`，正文里写 `![说明](/images/foo.jpg)`。
2. **跟文章放一起**（推荐，方便搬家）——把文章改成文件夹结构：

```
content/posts/我的新文章/
├── index.md
└── cover.jpg
```

正文里直接写 `![说明](cover.jpg)`。

---

## 四、改站点信息

全在 `hugo.toml` 顶部，改完保存即可：

```toml
baseURL = "https://example.com/"   # 上线前换成你的域名，末尾要有斜杠
title = "Mrpaker"                    # 左上角侧栏里的名字
```

`[params]` 里是模板用到的信息：

| 参数 | 位置 |
| --- | --- |
| `author` / `location` / `role` | 关于页的名字和一行简介；`role` 也用在首页「关于我」小卡上 |
| `avatarText` | 侧栏方形 Logo 和关于页头像里的那个字 |
| `description` | 站点默认 SEO 描述 |
| `since` | 版权起始年份（和当前年份相同就只显示一个年份） |
| `email` | 侧栏「写信给我」和页脚「邮箱」，留空则不显示 |
| `github` | 侧栏「GitHub」，留空则不显示 |

**首页大标题、副标题、搜索框提示语**不在这里，在 `content/_index.md` 的 front matter 里：

```toml
heroTitle = "今天想读点什么？"
heroSub = "独立开发、工程实践与技术随笔。"
description = "……"
```

放在那里是因为要能在 Pages CMS 的「首页」里直接改。`hugo.toml` 里同名参数只是兜底默认值。

侧栏导航是硬编码的，要加/删入口就编辑 `layouts/_partials/sidebar.html`。

---

## 五、改样式

整站是深色卡片风格，浅色只是次要选项。`assets/css/main.css` 最上面两段是配色变量，改这几个值整站就换风格：

```css
--bg: #0a0a0b;        /* 页面底色 */
--card: #141418;      /* 卡片底色 */
--text: #ecebe5;      /* 正文颜色 */
--accent: #d9543c;    /* 强调色（标签、链接、高亮） */
--serif: ...;         /* 大标题字体 */
--sb-w: 262px;        /* 左侧栏宽度 */
```

浅色模式在 `[data-theme="light"]` 那段，改对应几个值就行。顶栏右上角的按钮切换，**默认深色**，手动切过一次就记住选择。
卡片没有封面时用的 6 套渐变色板在「封面色板」那段（`.card-cover[data-c="0"]` 到 `data-c="5"`），按文章顺序轮着取。
CSS 会被 Hugo 压缩并加上指纹（防止浏览器读到旧缓存），不用手动处理。

### 读者能自己调的显示设置

顶栏最右边有个齿轮按钮，打开是一个设置面板，六项都即时生效：

| 设置项 | 可选值 | 存到 `<html>` 的属性 |
| --- | --- | --- |
| 外观 | 跟随系统 / 深色 / 浅色 | `data-theme` |
| 正文字号 | 小 14.5 / 标准 15.5 / 大 17.5 | `data-fs` |
| 阅读宽度 | 窄 600 / 标准 720 / 宽 900 | `data-rw` |
| 正文字体 | 黑体 / 宋体 | `data-font` |
| 阅读进度条 | 显示 / 隐藏 | `data-progress` |
| 代码自动换行 | 关闭 / 开启 | `data-wrap` |

这些选择只存在访客自己浏览器的 `localStorage` 里（键名 `blog-theme`、`blog-fs`、`blog-rw`、`blog-font`、`blog-progress`、`blog-wrap`），换设备不同步，也不会影响别人看到的默认样子。`layouts/_partials/head.html` 里有一小段内联脚本，在页面渲染前就把这些属性设好，所以刷新时不会先闪一下深色再变浅色。

想加一个自己的设置项，四处一起改：

1. `layouts/_partials/settings.html` 里照着现有 `.set-row` 复制一行，改 `data-key` 和按钮的 `data-val`；
2. `assets/js/main.js` 顶部的 `SET` 和 `DEFAULTS` 各加一个键；
3. `assets/js/main.js` 的 `applyAll()` 里加一行 `root.setAttribute(...)`；
4. `assets/css/main.css` 里用 `html[data-你的键="值"]` 写对应样式；
5. 顺手在 `head.html` 那段内联脚本里补一行，避免刷新闪动。

前四项不做第五项也能用，只是首次渲染时会有一次闪动。

---

## 六、部署上线

**当前已经在用 GitHub Pages 自动部署**，每次 `git push` 到 `main` 就会自动构建上线，大约一分钟。

- 线上地址：<https://mrpaker0910.github.io/mrpaker_blog/>
- 工作流：`.github/workflows/hugo.yml`（构建 → 上传 → 发布两个 job）
- Pages 来源：仓库 Settings → Pages → Source = **GitHub Actions**（只需设置一次）

日常发布只有三步：

```bash
git add -A
git commit -m "新增文章：xxx"
git push
```

进度和日志在仓库的 **Actions** 标签里看。

### 换成自己的域名

顺序很重要：**先加 DNS 解析，再在 GitHub 填域名**，否则校验会失败。

1. **加解析**（在域名商的控制台，比如阿里云/腾讯云/Cloudflare）：

   | 你想用的地址 | 记录类型 | 主机记录 | 记录值 |
   | --- | --- | --- | --- |
   | `blog.example.com`（子域） | CNAME | `blog` | `mrpaker0910.github.io` |
   | `example.com`（主域） | A | `@` | `185.199.108.153`<br>`185.199.109.153`<br>`185.199.110.153`<br>`185.199.111.153` |
   | `example.com`（主域，IPv6） | AAAA | `@` | `2606:50c0:8000::153`<br>`2606:50c0:8001::153`<br>`2606:50c0:8002::153`<br>`2606:50c0:8003::153` |

   建议子域（`blog.example.com`）最省事：只要一条 CNAME，也不影响主域上别的服务。

2. **在 GitHub 填域名**：仓库 Settings → Pages → Custom domain 输入域名 → Save。
   本项目用 Actions 发布，**不需要**在仓库里放 `CNAME` 文件（那是「从分支发布」才用的），填完设置就行。

3. **改 `baseURL`**：`hugo.toml` 里改成 `https://blog.example.com/`，否则 RSS、站点地图里的链接还指向 `github.io`。改完推一次。

4. **开 HTTPS**：DNS 校验通过（几分钟到几小时）后，Settings → Pages 里勾上 `Enforce HTTPS`。证书由 GitHub 自动签发，通常十几分钟内生效。

5. 绑定成功后，原来的 `mrpaker0910.github.io/mrpaker_blog/` 会自动跳转到新域名。

### 换别的托管

产物是纯静态文件，`hugo --minify` 生成的 `public/` 目录扔哪都能跑。Cloudflare Pages / Vercel 的做法是在平台里连这个 Git 仓库，构建命令 `hugo --minify`，输出目录 `public`，再补一个环境变量 `HUGO_VERSION=0.172.3`。

国内访问为主的话需要国内主机或对象存储 + CDN，域名要备案，这一步绕不过去。

---

## 七、目录结构

```
hugo-blog/
├── hugo.toml                 # 站点配置：域名、标题、参数、输出格式
├── .pages.yml                # Pages CMS 的浏览器编辑界面配置
├── archetypes/default.md     # 新建文章的模板（front matter 长这样）
├── content/
│   ├── _index.md             # 首页文案（大标题/副标题，可在 CMS 里改）
│   ├── about.md              # 关于页
│   ├── friends.md            # 友链页
│   └── posts/
│       ├── _index.md         # 文章列表页
│       └── *.md              # 文章，一篇一个文件
├── data/
│   └── sections.yaml         # 板块定义：中文名、简介、配色
├── layouts/
│   ├── baseof.html           # 全站骨架：侧栏 + 顶栏 + 主体 + 页脚 + 搜索浮层
│   ├── home.html             # 首页：大标题 / 板块条 / 特色卡 / 文章网格
│   ├── section.html          # 文章列表（含分页）
│   ├── page.html             # 文章详情（含目录、上一篇/下一篇）
│   ├── taxonomy.html         # 所有板块 / 所有标签
│   ├── term.html             # 单个板块 / 单个标签下的文章
│   ├── about/page.html       # 关于页
│   ├── friends/page.html     # 友链页
│   ├── index.json            # 全站文章索引，给前端搜索用
│   ├── 404.html              # 404
│   └── _partials/            # 侧栏、顶栏、文章卡片、页脚、阅读时长、分页……
├── static/
│   └── images/               # 网站图片
├── assets/
│   ├── css/main.css          # 全站样式
│   └── js/main.js            # 主题切换、搜索、推荐/最新排序、目录高亮
└── public/                   # 构建产物（已加入 .gitignore）
```

---

## 八、常见问题

**卡片封面怎么换成图片？**
在文章 front matter 里加 `cover = "/images/foo.jpg"`（图先传到 `static/images/`）。不填就用标题首字 + 渐变色块，没有图片也不会难看。

**「推荐」和「最新」有什么区别？**
「推荐」把 `featured = true` 的文章排前面，其余按时间倒序；「最新」纯按时间倒序。没标 `featured` 时两个列表看起来一样。

**搜索是怎么实现的？**
静态站没有后端。构建时首页额外输出一份 `index.json`（标题、标签、摘要、正文），前端按关键词打分排序。文章多了以后这个文件会变大，几百篇以内不用担心。

**首页大标题在哪改？**
`content/_index.md` 的 front matter，或者在 Pages CMS 的「首页」里改。

**文章写了但列表里没有？**
看 `draft` 是不是还是 `true`，以及 `date` 是不是未来时间（Hugo 默认不构建未来日期的文章）。

**板块想加一个，或者改个名字？**
改 `data/sections.yaml` 一个文件就够，加一条就多一个板块，详见上面「给文章选板块」。板块和标签的区别是：板块是栏目（一篇一个），标签是关键词（一篇可以多个）。

**标签页打不开？**
标签按原样生成路径，中文会被编码成 `/tags/%E6%8A%80%E6%9C%AF/`，这是正常的，浏览器会自动处理。不要手动把标签改成英文来"修复"。

**改了 CSS 但页面没变？**
样式文件名带指纹，理论上不会缓存。真遇到了就 `Ctrl + F5` 强制刷新。

**想加评论？**
静态站没有后端，接 giscus（基于 GitHub Discussions）最省事：在 `layouts/page.html` 的「全文完」后面加一段它的 `<script>` 即可。

---

## 九、这个站能做什么、不能做什么

参考的那类站点（带聊天室、留言板、登录后台）是跑着数据库的全栈程序。这个站是纯静态的，能力边界如下：

| 想要的功能 | 这个站的情况 |
| --- | --- |
| 写文章、改文案 | 有。Pages CMS 在浏览器里改，保存就发布 |
| 搜索、标签、RSS、深浅色 | 有，纯前端实现 |
| 留言板 / 评论 | 需要接第三方，giscus（基于 GitHub Discussions）是最省事的一种，见上 |
| 聊天室 | **没有**。需要长连接服务和数据库，静态站做不了 |
| 管理后台 / 登录 | 没有后台。Pages CMS 就是替代品，用 GitHub 账号登录 |
| 网址导航 | 可以做，但得自己加一页 + 一个数据文件，目前没建 |
| 赞赏码 | 没做，需要的话在文章底部放张收款图就行 |

要真的上聊天室和会员系统，就得换成 WordPress、Halo 这类带后端的程序，那需要一台服务器和数据库，不再是一年零成本的静态站。
