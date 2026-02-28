# Repository Guidelines

## 项目结构与模块组织
- `src/` 存放应用核心逻辑。
- `src/index.js` 是入口文件，负责引入全局样式并启动渲染流程。
- `src/ui/` 负责 DOM 渲染与界面行为（如 `render.js`、`simpleBarLib.js`）。
- `src/interaction/` 存放交互能力（如目录折叠/展开）。
- `src/structure/` 维护树形数据与遍历相关函数。
- `assets/` 存放 CSS、字体、图标、图片等静态资源。
- `public/index.html` 是模板文件，`webpack.config.js` 负责构建与开发服务配置。

## 构建、测试与本地开发命令
- `npm install`：安装依赖。
- `npm run dev`：启动开发服务器（`http://localhost:4063`），启用热更新与 source map。
- `npm run build`：构建生产包到 `dist/`，输出带内容哈希的资源。
- `npm test`：当前为占位脚本，会直接报错退出；接入测试框架后再使用。

## 代码风格与命名规范
- JavaScript 使用 4 空格缩进，保持现有“无分号”风格。
- 变量与函数使用 `camelCase`，名称应表达行为语义（如 `renderActiveArticle`、`toggleFolder`）。
- 按职责拆分模块，避免跨层混杂（`ui`、`interaction`、`structure`）。
- CSS 文件使用小写与语义化命名（如 `catalogue.css`、`tree.css`）。
- 当前仓库未配置统一 lint/format 工具，提交前请与邻近代码风格保持一致。

## 测试指南
- 当前未配置自动化测试框架。
- 涉及 UI 改动时，请在 `npm run dev` 下至少手动验证：
  - 目录折叠/展开动画
  - 文章区与目录区激活/非激活状态切换
  - SimpleBar 自定义滚动行为
- 如需新增测试，建议就近放置到对应模块目录（例如 `src/ui/__tests__/render.test.js`），并同步更新 `npm test` 脚本。

## 提交与 Pull Request 规范
- 现有提交历史多为编号式短句（常见形式：`1. ...`）。
- 建议使用简短、祈使句式的提交信息，清楚说明可见改动。
- 每次提交聚焦单一主题（渲染、交互、样式或配置）。
- PR 至少应包含：
  - 变更目的与范围
  - 关键改动文件
  - 手动验证步骤
  - UI 改动的截图或 GIF
  - 关联 Issue（如有）

## 安全与配置提示
- 不要提交 `node_modules/`、`dist/`、`.env`、IDE 目录等产物（已在 `.gitignore` 中忽略）。
- 请保持 `assets/fonts`、`assets/iconfont` 等静态资源路径稳定，避免生产环境资源引用失效。
