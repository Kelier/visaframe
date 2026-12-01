# VisaFrame 签照

在浏览器中按目的地制作签证照片。标准模式支持拍照、上传、裁切、背景检查和 JPG 导出。AI 模式使用用户自己的 Google Gemini API key 生成参考样张。

## 本地运行

使用 Node.js 22，在仓库根目录运行：

```sh
npm ci
npm run dev
```

`npm test -- --runInBand` 运行单元测试。`npm run build` 执行 TypeScript 严格检查并生成静态目录 `dist/`。

## 部署到 Netlify

在 Netlify 的 **Add new project → Import an existing project** 中选择 GitHub 仓库和 `main` 分支。对于私有仓库，先为 Netlify 的 GitHub App 授予该仓库的访问权限。

Netlify 会读取根目录的 [netlify.toml](./netlify.toml)，使用 Node.js 22 运行 `npm run build`，发布 `dist/`。后续推送到 `main` 会触发重新部署。[Netlify 仓库导入指南](https://docs.netlify.com/manage/projects/add-new-project/#import-from-an-existing-repository)

标准制作在本机运行。AI 用户在页面的「API 设置」中输入密钥，浏览器仅在生成时向 Google 发送密钥、参考图和描述，刷新后清除密钥。若 Google 密钥启用了网站来源限制，请将实际 Netlify 域名或自定义域名加入允许列表。
