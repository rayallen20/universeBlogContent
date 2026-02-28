# Vue3 + Webpack 组件化拆分方案（用于后续沟通）

## 1. 目标与范围
基于现有原生 JS 版本，保持功能不变进行重构：
- 树目录渲染与折叠/展开
- 目录/文章双区域联动
- 文章区激活/非激活状态切换
- “专注目录”蒙版模式
- SimpleBar 自定义滚动

本方案优先解决组件边界清晰、状态单向流动、后续可测试。

## 2. 推荐目录结构
```text
src/
  main.js
  App.vue
  components/
    layout/
      HeaderBar.vue
      MainSplitLayout.vue
    catalogue/
      CataloguePanel.vue
      TreeView.vue
      TreeNode.vue
      TreeNodeRow.vue
    article/
      ArticlePanel.vue
      ArticleActiveView.vue
      ArticleInactiveView.vue
      FocusToggleButton.vue
  composables/
    useBlogState.js
    useTreeTraversal.js
    useSimpleBar.js
  data/
    treeData.js
  styles/
    index.css
```

## 3. 组件职责拆分
- `App.vue`：页面壳层，只做组装与状态注入。
- `HeaderBar`：仅展示当前路径标题。
- `MainSplitLayout`：维护左右面板布局类名，不直接处理业务。
- `CataloguePanel`：目录区域容器，负责目录点击事件上抛。
- `TreeView`：递归渲染树。
- `TreeNode`：节点状态（是否折叠、是否激活）的视图表达。
- `ArticlePanel`：根据 `activeNode.type` 选择激活态/非激活态子视图。
- `ArticleActiveView`：文章展示 + “专注目录”按钮。
- `ArticleInactiveView`：目录节点简介 + “开启文章”按钮。

## 4. 状态设计（先不用 Pinia）
使用 `composables/useBlogState.js` 统一管理，`provide/inject` 下发：
- `activeNodeId`
- `activeNode`
- `rootToActivePath`
- `phase`（`renderLeaf` / `renderNonleaf`）
- `collapsedIdSet`
- `isCatalogueFocusMode`

核心动作：
- `selectNode(id)`：选中节点并更新 phase/path。
- `toggleFolder(id)`：切换折叠集合。
- `openFirstLeafFromActiveFolder()`：从当前文件夹进入首个叶子。
- `toggleFocusMode(on)`：切换蒙版模式。
- `expandPath(pathIds)` / `ensureNodeVisible(id)`。

## 5. 事件流约定
- 子组件只发事件，不直接改全局状态。
- 统一事件名：
  - `node-click`
  - `toggle-folder`
  - `open-article`
  - `focus-catalogue`
- 业务更新集中在 `useBlogState`，避免状态散落在组件树。

## 6. 与当前代码映射
- `src/ui/render.js` -> 拆为 `App + layout + article + catalogue` 多组件。
- `src/interaction/toggleFolder.js` -> 逻辑迁移到 `useBlogState` + `useTreeTraversal`。
- `src/structure/tree.js` -> `data/treeData.js`（纯数据）+ traversal composable（纯函数）。
- `src/ui/simpleBarLib.js` -> `composables/useSimpleBar.js`。

## 7. 分阶段迁移建议
1. 先搭 Vue3 + Webpack 基础运行（保留现有 CSS，不改视觉）。
2. 完成树组件递归渲染与节点选中。
3. 接入文章区两种状态与路径标题联动。
4. 接入蒙版模式与 SimpleBar。
5. 清理旧 DOM 直操逻辑，补最小单测（traversal 和状态动作）。

## 8. 约束与边界
- 迁移初期不引入 UI 框架，减少变量。
- 先维持 JS + JSDoc；若后续复杂度提升再升级 TS。
- 所有样式优先复用现有 `assets/*.css`，只在组件内补充必要局部样式。
