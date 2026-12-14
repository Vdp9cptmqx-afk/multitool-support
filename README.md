# Multi-tool Screen Translator · 实时屏幕翻译

[产品首页](https://vdp9cptmqx-afk.github.io/multitool-support/) · [使用指南](https://vdp9cptmqx-afk.github.io/multitool-support/guide.html) · [技术支持](https://vdp9cptmqx-afk.github.io/multitool-support/support.html) · [隐私政策](https://vdp9cptmqx-afk.github.io/multitool-support/privacy.html)

这是 Multi-tool 的静态产品和支持网站。当前文档对应 macOS 应用 1.14.66（104）。应用尚未在 Mac App Store 上架。

## 反馈

先阅读[常见问题](faq.html)和[排查步骤](support.html)。[GitHub Issues](https://github.com/Vdp9cptmqx-afk/multitool-support/issues) 的内容公开可见，请只使用非敏感的示例描述问题。

## 站点维护

- 根目录是简体中文，`zh-Hant/` 和 `en/` 分别是繁体中文与英文。每种语言均包含首页、指南、常见问题、更新日志、支持与隐私六份独立 HTML。
- 从仓库目录运行 `python3 -m http.server 8000 --bind 127.0.0.1` 后打开 [本机预览](http://127.0.0.1:8000/)。线上使用 GitHub Pages 的 `main` 分支根目录，保留 `.nojekyll`，无需安装构建依赖。
- 样式、脚本、应用图标和截图均位于 `assets/`。链接使用相对路径。更换域名或项目名时同步更新各页 canonical、hreflang、社交分享元数据和 `sitemap.xml`。
- 发布新版前核对三种语言的功能、快捷键、系统要求、隐私政策与联系渠道。只在拿到正式商店页面后替换首页的上架提示。
- 发布后检查 HTTPS、三语切换、系统外观、减少动态效果、键盘操作、手机布局、禁用 JavaScript 后的直达链接及锚点。

## 界面图来源

截图取自 1.14.66 的实际 macOS 界面组件，使用演示内容。字幕窗口使用示例台词，录制控制台展示录制开始前的设置。图标由应用原始图标转换。

演示画面中的摄影作品来自 [David Becker](https://unsplash.com/photos/58X3XfxxevU)、[Ben Wicks](https://unsplash.com/photos/B3nIwF01mx4) 和 [David Becker](https://unsplash.com/photos/TEX6zMNx8xw)，适用 [Unsplash License](https://unsplash.com/license)。
