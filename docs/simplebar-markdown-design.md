# 右侧内容区「SimpleBar + Markdown 渲染」设计文档（评审版）

## 1. 现状与问题（基于当前代码）

- 当前右侧区域在两种状态下切换了不同的滚动宿主：
1. 非激活态：`SimpleBar` 挂在 `.article`
2. 激活态：`SimpleBar` 挂在 `.articleBody`
- 这会导致样式选择器复杂、维护成本高（你现在的滚动条 CSS 里也同时写了 `.article` 和 `.articleBody` 两套路径）。
- 当前内容是纯文本 `textContent`，还没有 Markdown 到 HTML 的渲染链路。

相关文件：
- [src/ui/render.js](/Users/yanglei/Desktop/universeBlogContent/src/ui/render.js)
- [src/ui/simpleBarLib.js](/Users/yanglei/Desktop/universeBlogContent/src/ui/simpleBarLib.js)
- [assets/article.css](/Users/yanglei/Desktop/universeBlogContent/assets/article.css)
- [assets/scroll/common.css](/Users/yanglei/Desktop/universeBlogContent/assets/scroll/common.css)

## 2. 目标

1. 右侧内容区始终保留自定义滚动条样式（SimpleBar）。
2. 支持渲染 Markdown 内容（标题、段落、列表、代码块、引用、图片等）。
3. 保持你现有的激活/非激活交互（专注目录、恢复文章）不被破坏。
4. 让 CSS 结构更清晰，后续你自己也能维护。

## 3. 核心设计原则

1. 单一滚动宿主原则：右侧统一只让一个容器承担滚动（建议固定为 `.articleBody`）。
2. 结构稳定原则：尽量不要在状态切换时反复“换宿主 + 大量重建层级”，只更新内容和状态类名。
3. 样式分层原则：容器布局样式、滚动条样式、Markdown 内容样式分离。
4. 渲染安全原则：Markdown 转 HTML 后做一次安全清理再插入。

## 4. 推荐结构设计（右侧区域）

建议固定结构为：

```html
<div class="article article--active|article--inactive">
  <div class="articleBody" data-simplebar>
    <h2 class="title">...</h2>
    <div class="articleContent markdown-body">...</div>
    <span class="createdAt">...</span>
  </div>
  <button class="bottomButton">...</button>
</div>
```

要点：
1. `SimpleBar` 永远挂在 `.articleBody`，不再挂到 `.article`。
2. `.article` 负责外框、宽度、按钮定位、蒙版状态。
3. `.articleBody` 负责滚动。
4. Markdown 只渲染到 `.articleContent.markdown-body`，避免污染其他区域样式。

## 5. 渲染流程设计

1. 初始化时创建一次 `.articleBody` 并挂载 `SimpleBar`。
2. 每次切换节点时只做三件事：
1. 更新状态 class（active/inactive/hasMask）
2. 更新内容区（普通文本或 Markdown HTML）
3. 调用 `simpleBarInstance.recalculate()`
3. 不再频繁 `unMount()` / `new SimpleBar()`，除非元素被销毁。

## 6. CSS 设计方案

1. 容器层（`article.css`）：
- `.article`：`position: relative; overflow: hidden;`
- `.articleBody`：`height: 100%; min-height: 0;`
- 按钮保持绝对定位或 sticky（按你当前视觉保留）。
2. 滚动条层（`assets/scroll/*.css`）：
- 选择器收敛为 `.article .articleBody .simplebar-track...`
- 不再维护 `.article` 和 `.articleBody` 两套重复路径。
3. Markdown 层（新增如 `assets/markdown.css`）：
- 只作用于 `.markdown-body`
- 覆盖常见元素：`h1~h6, p, ul/ol, li, blockquote, pre code, table, img, a`
- 处理长内容：`pre { overflow: auto }`、`img { max-width: 100% }`、`word-break`。

## 7. Markdown 技术选型建议

1. 解析：`marked` 或 `markdown-it`。
2. 安全：`DOMPurify` 做 HTML sanitize。
3. 渲染策略：
- 文件节点：渲染 Markdown
- 文件夹节点：保留你现在的简介文本（可后续也转 Markdown）

## 8. 风险与规避

1. 风险：按钮遮挡底部内容。
- 规避：`.articleBody` 保留底部 `padding-bottom`（你现在已做，继续保留）。
2. 风险：切换状态后滚动条不更新。
- 规避：内容更新后统一 `recalculate()`。
3. 风险：Markdown 样式“串到全站”。
- 规避：全部以 `.markdown-body` 作为作用域前缀。

## 9. 实施顺序（进入编码时）

1. 先重构右侧 DOM 与 SimpleBar 挂载点（统一 `.articleBody`）。
2. 再重构滚动条 CSS 选择器（去重收敛）。
3. 再接入 Markdown 解析与 sanitize。
4. 最后补 `.markdown-body` 主题样式并做手动回归测试（折叠/展开、专注目录、滚动行为）。

如果这版设计你认可，我下一步就按这个方案进入编码，并尽量最小改动地落地。
