# X / 抖音媒体下载器

一个静态网页前端 + Cloudflare Workers 抖音解析代理的轻量项目。前端可部署到 **GitHub Pages**，抖音解析接口部署到 **Cloudflare Workers**。X 帖子媒体通过 FxTwitter / vxTwitter 公开接口读取。

## 功能

- 解析 X 帖子中的图片、视频和 GIF（GIF 可尝试转换为真正的 GIF）。
- 解析抖音分享链接，显示作品图片或视频。
- 单个下载、批量下载、打开原文件。
- 复制抖音作品文案。
- 适配手机和桌面，支持系统深色模式。

> 说明：第三方解析服务、平台页面结构和跨域策略可能变化；部分受限、删除、私密或需要登录的内容无法解析。请仅下载自己有权保存的内容，并遵守相关平台规则及当地法律。

## 项目结构

```text
.
├── index.html      # GitHub Pages 前端
├── worker.js       # Cloudflare Workers 抖音解析与媒体代理
└── README.md
```

## 一、部署前修改 Worker 的网页域名

打开 `worker.js`，找到：

```js
const ORIGIN = 'https://htofviola.github.io';
```

改成你实际的 GitHub Pages 源站地址，例如：

```js
const ORIGIN = 'https://你的GitHub用户名.github.io';
```

如果使用项目站点（`https://用户名.github.io/仓库名/`），Origin 只填写域名部分，不包含仓库路径：

```js
const ORIGIN = 'https://你的GitHub用户名.github.io';
```

如果你的 Pages 使用自定义域名，则填写自定义域名的源（协议 + 域名）。

## 二、部署前端到 GitHub Pages

1. 在 GitHub 新建一个公开或私有仓库（例如 `x-douyin-downloader`）。
2. 将本项目中的 `index.html`、`worker.js`、`README.md` 上传到仓库根目录。
3. 进入仓库 **Settings → Pages**。
4. 在 **Build and deployment** 中选择 **Deploy from a branch**。
5. Branch 选择 `main`，目录选择 `/ (root)`，保存。
6. 等待 GitHub Pages 发布，打开 Pages 页面显示的网址。

## 三、部署抖音接口到 Cloudflare Workers

1. 登录 Cloudflare Dashboard，进入 **Workers & Pages → Create → Worker**。
2. 创建 Worker。
3. 将仓库中的 `worker.js` 全部内容粘贴到 Worker 编辑器，替换默认代码。
4. 确认 `ORIGIN` 已改为你的 GitHub Pages 域名。
5. 点击 **Deploy**，复制 Worker 地址，通常形如 `https://你的项目名.你的账号.workers.dev`。

## 四、在网页中设置 Worker 地址

1. 打开 GitHub Pages 网页。
2. 将 Cloudflare Worker 的完整 HTTPS 地址粘贴到输入框。
3. 点击“提取”。页面提示“抖音接口已保存”后，接口地址会保存在当前浏览器的 `localStorage` 中。
4. 之后粘贴抖音分享链接或分享文字，再点“提取”。

每个浏览器/设备需要分别设置一次 Worker 地址。

## 使用方法

### X

1. 复制 X 帖子链接，链接中应包含 `/status/` 和帖子编号。
2. 粘贴到网页输入框并点击“提取”。
3. 可预览媒体、下载单个文件或点击“下载全部”。

### 抖音

1. 先按上文设置 Worker 地址。
2. 复制抖音分享链接或完整分享文字。
3. 粘贴并点击“提取”。
4. 可下载图片/视频、批量下载或复制作品文案。

## 常见问题

- **提示连不上抖音接口**：检查 Worker 地址是否正确、Worker 是否已部署，以及 `ORIGIN` 是否与网页域名一致。
- **提示没有找到作品编号**：确认粘贴的是抖音分享链接或包含有效链接的分享文字。
- **抖音作品无法解析**：作品可能不可公开访问，或抖音页面结构/接口已变化，也可能触发平台限制。
- **X 无法读取**：FxTwitter / vxTwitter 可能暂时不可用，帖子也可能已删除、设为受限或不含媒体。
- **下载没有弹窗**：检查浏览器下载设置；批量下载时浏览器可能限制连续下载，请允许该站点下载多个文件。

## 安全与隐私说明

- Worker 仅允许配置的 GitHub Pages Origin 发起浏览器跨域请求，并限制媒体代理目标为抖音相关域名。
- 前端只在浏览器本地保存 Worker 地址，不会将其提交到 GitHub。
- 不要在前端代码或公开仓库中放置 API 密钥、Cookie、账号密码等秘密。
- 本项目依赖第三方服务及平台公开页面，无法保证长期可用。

## 许可证

建议在确认代码来源及第三方依赖许可后，再添加 LICENSE 文件。若你拥有本项目代码的发布权，可选择 MIT License。
