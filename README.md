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
| `description` | 列表页摘要，也用作 SEO 描述；不填则自动截取正文前段 |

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
title = "石昌伟"                    # 导航栏左边的名字
```

`[params]` 里是模板用到的信息：

| 参数 | 位置 |
| --- | --- |
| `author` / `location` / `role` | 关于页的名字和一行简介 |
| `avatarText` | 关于页圆形头像里的那个字 |
| `description` | 首页副标题、以及各页的默认 SEO 描述 |
| `heroLine1` / `heroLine2` / `heroAccent` | 首页大标题的三段（第三段是红色） |
| `email` / `github` | 页脚链接，留空则不显示 |
| `since` | 页脚版权起始年份 |

导航菜单在文件底部的 `[[menus.main]]`，加一条就多一个入口。

---

## 五、改样式

`assets/css/main.css` 最上面 20 行是配色和字体变量，改这几个值整站就换风格：

```css
--paper: #faf8f4;   /* 背景 */
--ink: #1b1a17;     /* 正文颜色 */
--accent: #a8422b;  /* 强调色（标题里的红、链接、按钮） */
--serif: ...;       /* 标题字体 */
```

深色模式在 `[data-theme="dark"]` 那段，改对应几个值就行。
CSS 会被 Hugo 压缩并加上指纹（防止浏览器读到旧缓存），不用手动处理。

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
├── hugo.toml                 # 站点配置：域名、标题、菜单、参数
├── archetypes/default.md     # 新建文章的模板（front matter 长这样）
├── content/
│   ├── _index.md             # 首页（内容不用管，模板里写死了布局）
│   ├── about.md              # 关于页
│   └── posts/
│       ├── _index.md         # 文章列表页
│       └── *.md              # 文章，一篇一个文件
├── layouts/
│   ├── baseof.html           # 全站骨架：head + 导航 + 主体 + 页脚
│   ├── home.html             # 首页
│   ├── section.html          # 文章列表（含分页、标签筛选）
│   ├── page.html             # 文章详情（含目录、上一篇/下一篇）
│   ├── taxonomy.html         # 所有标签
│   ├── term.html             # 单个标签下的文章
│   ├── about/page.html       # 关于页
│   ├── 404.html              # 404
│   └── _partials/            # 可复用片段：head、导航、页脚、列表项、分页、阅读时长
├── assets/
│   ├── css/main.css          # 全站样式
│   └── js/main.js            # 深浅色、阅读进度、代码复制、目录高亮
└── public/                   # 构建产物（已加入 .gitignore）
```

---

## 八、常见问题

**文章写了但列表里没有？**
看 `draft` 是不是还是 `true`，以及 `date` 是不是未来时间（Hugo 默认不构建未来日期的文章）。

**标签页打不开？**
标签按原样生成路径，中文会被编码成 `/tags/%E6%8A%80%E6%9C%AF/`，这是正常的，浏览器会自动处理。不要手动把标签改成英文来"修复"。

**改了 CSS 但页面没变？**
样式文件名带指纹，理论上不会缓存。真遇到了就 `Ctrl + F5` 强制刷新。

**想加评论？**
静态站没有后端，接 giscus（基于 GitHub Discussions）最省事：在 `layouts/page.html` 的「全文完」后面加一段它的 `<script>` 即可。
