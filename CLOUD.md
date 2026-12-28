# MeowMeow Island 云端开发

仓库为 szj1245319472-bit/MeowMeow-Island。每次从最新 main 新建开发分支，预览确认后再合并。main 更新会影响 GitHub Pages 正式网站。

使用带有 Node.js 18+ 和 Python 3 的环境。网站是静态文件，依赖随仓库提供，无需安装包或填写密钥。

在仓库根目录运行以下命令检查模块语法和本地资源引用，再启动开发预览。

```sh
node scripts/check.mjs
python3 -m http.server 8000 --bind 127.0.0.1
```

在同一环境访问 http://127.0.0.1:8000/ 。此地址仅用于环境内测试。结束测试后停止服务。

用支持 WebGL 的浏览器验证场景、屏幕与分类入口、黑猫、百叶窗及手机布局。检查浏览器控制台和资源加载。静态检查不能替代浏览器验证。记录通过项和未验证项。

## 独立预览

Cloudflare Pages 使用独立项目，选择 preview 作为该项目的发布分支，关闭其他分支的自动预览。构建命令为 node scripts/preview.mjs，输出目录为 dist，根目录为仓库根目录。每次推送 preview 后检查构建结果。GitHub Pages 正式站继续使用 main。

预览地址可公开访问。禁止索引不等于访问控制，请勿上传未授权公开的素材。验证通过后仅将已审核的网站改动合并到 main。

- [固定预览网址](https://meowmeow-island-preview.pages.dev/) 随 preview 分支成功部署而更新。
- [正式网站](https://szj1245319472-bit.github.io/MeowMeow-Island/) 由 main 分支发布。

云端编辑预览版时请选择 preview 分支。Cloudflare Pages 项目 meowmeow-island-preview 的 Production 指预览站自身，核对部署记录中的提交编号即可判断当前版本。
