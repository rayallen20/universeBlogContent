import {dfsFindFirstLeafNode, dfsFindNodeWithPath, initCollapsed, renderTree, tree} from "../structure/tree";
import {ensureNodeVisible, expandPath, toggleFolder} from "../interaction/toggleFolder";
import {mountSimpleBar} from "./simpleBarLib";
import {renderMarkdownToHtml} from "./markdownRenderer";

/**
 * @type {Object} state - 本对象用于保存页面当前的渲染状态
 * @property {string} phase - 当前渲染状态
 *      renderNonleaf: 渲染非叶节点(文件夹)
 *      renderLeaf: 渲染叶子节点(文件)
 * @property {Object} activeNode - 当前被渲染的节点对象
 * @property {Array<Object>} rootToActivePath - 从根节点到当前渲染节点的路径数组 若当前渲染节点为根节点则为null
 * */
const state = {
    // phase: 'renderLeaf',
    // activeNode: tree.children[0].children[0],
    // rootToActivePath: [tree, tree.children[0]],
    phase: 'renderNonleaf',
    activeNode: tree,
    rootToActivePath: [],
}

/**
 * @type {HTMLDivElement} catalogueElement - 目录区域的根元素
 * */
const catalogueElement = document.querySelector('.catalogue')

/**
 * @type {HTMLDivElement} articleElement - 文章区域的根元素
 * */
const articleElement = document.querySelector('.article')

// 右侧区域采用“固定骨架 + 更新内容”的渲染方式，避免反复销毁/重建滚动宿主。
/**
 * @type {HTMLDivElement|null} articleBodyElement - 文章区域滚动宿主(.articleBody)
 * */
let articleBodyElement = null
/**
 * @type {HTMLHeadingElement|null} articleTitleElement - 文章标题元素(.title)
 * */
let articleTitleElement = null
/**
 * @type {HTMLDivElement|null} articleContentElement - 文章正文容器(.articleContent)
 * */
let articleContentElement = null
/**
 * @type {HTMLSpanElement|null} articleCreatedAtElement - 文章日期元素(.createdAt)
 * */
let articleCreatedAtElement = null
/**
 * @type {HTMLButtonElement|null} articleButtonElement - 底部操作按钮
 * */
let articleButtonElement = null

/**
 * @type {HTMLHeadingElement} pageTitleElement - 页面头部的标题元素
 * */
const pageTitleElement = document.querySelector('.header h2');

/**
 * 本函数用于在页面第一次加载时 按状态机中记录的初始状态渲染页面
 * 初态: 渲染根节点(非叶节点)
 * */
export function initRender() {
    createArticleScaffold()
    renderCatalogue()
    renderArticle()
    renderPageTitle()

    initCollapsed(tree, 0)
    const treeElement = renderTree(tree)
    catalogueElement.appendChild(treeElement)

    // 监听点击事件,实现折叠/展开功能
    catalogueElement.addEventListener('click', clickHandle)
}

/**
 * 本函数用于根据当前激活节点路径更新页面头部标题
 * */
function renderPageTitle() {
    if (state.rootToActivePath.length === 0) {
        pageTitleElement.textContent = state.activeNode.name
        return
    }

    let path = state.rootToActivePath.map(node => node.name).join('/')
    path += `/${state.activeNode.name}`
    pageTitleElement.textContent = path
}

/**
 * 本函数用于根据状态机中记录的当前状态渲染目录区域
 * */
function renderCatalogue() {
    if (state.phase === 'renderNonleaf') {
        renderActiveCatalogue()
    }

    if (state.phase === 'renderLeaf') {
        renderInactiveCatalogue()
    }
}

/**
 * 本函数用于渲染激活状态的目录区域
 * */
function renderActiveCatalogue() {
    catalogueElement.classList.remove('catalogueInactive')
    catalogueElement.classList.add('catalogueActive')
}

/**
 * 本函数用于渲染非激活状态的目录区域
 * */
function renderInactiveCatalogue() {
    catalogueElement.classList.remove('catalogueActive')
    catalogueElement.classList.add('catalogueInactive')
}

/**
 * 本函数用于根据状态机中记录的当前状态渲染文章区域
 * */
function renderArticle() {
    if (state.phase === 'renderNonleaf') {
        renderInactiveArticle()
    }

    if (state.phase === 'renderLeaf') {
        renderActiveArticle()
    }
}

/**
 * 本函数用于渲染激活状态的文章区域
 * 激活状态的文章区域结构为:
 * <div class="article">
 *     <div class="articleBody" data-simplebar>
 *         <h2 class="title">
 *             <div class="leftTrapezoid"></div>
 *             <div class="literal"></div>
 *         </h2>
 *
 *         <div class="articleContent markdown-body"></div>
 *
 *         <span class="createdAt">2026-01-22</span>
 *     </div>
 *
 *     <button class="bottomButton">
 *         <i class="iconfont icon-mulu"></i>
 *         <span>专注目录</span>
 *     </button>
 * </div>
 * */
function renderActiveArticle() {
    // 激活态：目录弱化，文章主视图。
    articleElement.classList.remove('articleInactive')
    articleElement.classList.add('articleActive')
    articleElement.classList.remove('hasMask')

    articleTitleElement.replaceChildren()
    articleTitleElement.classList.add('title')
    // 左侧小梯形
    const leftTrapezoidElement = document.createElement('div')
    leftTrapezoidElement.classList.add('leftTrapezoid')
    articleTitleElement.appendChild(leftTrapezoidElement)
    // 右侧文字
    const titleLiteralElement = document.createElement('div')
    titleLiteralElement.classList.add('literal')
    titleLiteralElement.textContent = state.activeNode.name
    articleTitleElement.appendChild(titleLiteralElement)

    articleContentElement.classList.remove('content')
    articleContentElement.classList.add('articleContent', 'markdown-body')
    // 文件节点按 Markdown 渲染，输出经 sanitize 的安全 HTML。
    articleContentElement.innerHTML = renderMarkdownToHtml(getLeafMarkdownContent(state.activeNode))
    articleCreatedAtElement.textContent = state.activeNode.createdAt

    resetToConcentrateButton()
    // 内容切换后重新计算滚动条尺寸。
    mountSimpleBar(articleBodyElement)
}

/**
 * 本函数用于渲染非激活状态的文章区域
 * 非激活状态的文章区域结构为:
 * <div class="article">
 *     <div class="articleBody" data-simplebar>
 *         <h2 class="title"></h2>
 *         <div class="articleContent content"></div>
 *     </div>
 *
 *     <button class="bottomButton">开启文章</button>
 * </div>
 * */
function renderInactiveArticle() {
    // 非激活态：展示目录节点简介，等待用户“开启文章”。
    articleElement.classList.remove('articleActive')
    articleElement.classList.remove('hasMask')
    articleElement.classList.add('articleInactive')

    articleTitleElement.replaceChildren()
    articleTitleElement.textContent = state.activeNode.name

    articleContentElement.classList.remove('markdown-body')
    articleContentElement.classList.add('articleContent', 'content')
    articleContentElement.textContent = state.activeNode.intro
    articleCreatedAtElement.textContent = state.activeNode.createdAt

    resetToOpenArticleButton()
    mountSimpleBar(articleBodyElement)
}

/**
 * 本函数用于修改当前状态机中的渲染节点状态/激活节点/路径
 * @param {number} targetId - 目标节点的id
 * */
function changeActiveNode(targetId) {
    const {node, path} = dfsFindNodeWithPath(tree, targetId, [])
    state.activeNode = node
    state.rootToActivePath = path

    if (state.activeNode === null) {
        return
    }

    if (state.activeNode.type === 'folder') {
        state.phase = 'renderNonleaf'
    }

    if (state.activeNode.type === 'file') {
        state.phase = 'renderLeaf'
    }

    renderPageTitle()
    renderCatalogue()
    renderArticle()
}

/**
 * 本函数用于处理开启文章按钮的点击事件
 * 开启文章的逻辑:
 * 1. 找到当前非叶节点下的第一个叶子节点,并切换渲染状态到该叶子节点
 * 2. 在目录区域中展开从根节点到该叶子节点的父节点的路径
 * 3. 将该叶子节点滚动到可视区域
 * @param {MouseEvent} event - 点击事件对象
 * */
function openArticle(event) {
    const targetNonleafNode = dfsFindFirstLeafNode(tree, state.activeNode.id)
    if (targetNonleafNode === null) {
        return
    }

    // 切换渲染状态到该叶子节点
    changeActiveNode(targetNonleafNode.id)

    // 在目录区域中展开从根节点到该叶子节点的父节点的路径
    expandPath(state.rootToActivePath, catalogueElement)

    // 将该叶子节点滚动到可视区域
    const focusFolderId = state.rootToActivePath.length
        ? state.rootToActivePath[state.rootToActivePath.length - 1].id
        : null

    if (focusFolderId !== null) {
        const options = {
            behavior: 'smooth',
            block: 'center',
        }
        ensureNodeVisible(catalogueElement, focusFolderId, options)
    }
}

/**
 * 本函数用于处理专注目录按钮的点击事件
 * 专注目录的逻辑:
 * 1. 调整目录区域和文章区域的宽窄/透明度/交互性
 * 2. 在文章区域增加蒙版
 * 3. 修改底部按钮的样式和监听器
 * @param {MouseEvent} event - 点击事件对象
 * */
function concentrateCatalogue(event) {
    // 调整宽窄
    catalogueElement.style.width = '70%'
    catalogueElement.style.opacity = '1'
    catalogueElement.style.pointerEvents = 'auto'
    articleElement.style.width = 'calc(100% - 70% - 31px)'
    articleElement.style.pointerEvents = 'none'

    // 增加蒙版
    articleElement.classList.add('hasMask')

    articleButtonElement.className = 'hasMaskButton'
    articleButtonElement.replaceChildren()
    articleButtonElement.textContent = '开启文章'
    articleButtonElement.onclick = resetToArticleActive
}

/**
 * 本函数用于恢复文章激活状态的点击事件
 * 恢复文章激活状态的逻辑:
 * 1. 恢复目录区域和文章区域的宽窄/透明度/交互性
 * 2. 移除文章区域的蒙版
 * 3. 恢复底部按钮的样式和监听器
 * @param {MouseEvent} event - 点击事件对象
 * */
function resetToArticleActive(event) {
    // 恢复宽窄
    catalogueElement.style.width = '30%'
    catalogueElement.style.opacity = '0.3'
    catalogueElement.style.pointerEvents = 'none'
    articleElement.style.width = 'calc(100% - 30% - 31px)'
    articleElement.style.pointerEvents = 'auto'

    // 移除蒙版
    articleElement.classList.remove('hasMask')

    resetToConcentrateButton()
}

/**
 * 本函数用于获取叶子节点的 Markdown 内容
 * 规则:
 * 1. 若节点包含content字段且非空,直接返回该字段
 * 2. 否则返回一份用于联调滚动/样式的长示例文档
 * @param {Object} node - 当前叶子节点对象
 * @returns {string} - Markdown 文本
 * */
function getLeafMarkdownContent(node) {
    // 若数据源已提供正文，优先使用真实 Markdown。
    if (typeof node.content === 'string' && node.content.trim() !== '') {
        return node.content
    }

    // 否则生成一份足够长的示例文档，用于滚动/样式联调。
    const sectionList = []
    for (let index = 1; index <= 12; index++) {
        sectionList.push(`### 示例章节 ${index}

这是第 ${index} 段示例正文，用于验证右侧文章区在长内容场景下的滚动行为是否正常，包含普通段落、列表、引用和代码块。

- 要点 A：滚动条轨道与滑块的渐变样式
- 要点 B：内容区和底部按钮的遮挡关系
- 要点 C：专注目录/恢复文章状态切换后的滚动条是否仍生效

> 这是第 ${index} 段引用内容，用来观察块级元素的间距与排版。

\`\`\`js
const chapter = ${index}
const title = '章节-' + chapter
const nodeName = '${node.name}'
console.log({ chapter, title, nodeName })
\`\`\`
`)
    }

    return `## ${node.name}

这是示例 Markdown 长文档，后续可以直接替换为真实文章正文。

### 当前节点信息

- 名称：${node.name}
- 创建时间：${node.createdAt}
- 节点 ID：${node.id}

> 目录区交互保持不变，右侧统一使用 \`.articleBody\` 作为滚动宿主。

\`\`\`js
const articleNode = {
    id: ${node.id},
    name: '${node.name}'
}
\`\`\`

${sectionList.join('\n\n')}
`
}

/**
 * 本函数用于创建右侧文章区的固定骨架结构并初始化滚动宿主
 * 骨架仅创建一次,后续状态切换只更新内容
 * */
function createArticleScaffold() {
    // 只在初始化阶段创建一次骨架：外层 article + 滚动层 articleBody + 底部按钮。
    articleElement.replaceChildren()
    articleElement.classList.remove('hasMask')

    articleBodyElement = document.createElement('div')
    articleBodyElement.classList.add('articleBody')
    articleBodyElement.setAttribute('data-simplebar', '')

    articleTitleElement = document.createElement('h2')
    articleTitleElement.classList.add('title')

    articleContentElement = document.createElement('div')
    articleContentElement.classList.add('articleContent')

    articleCreatedAtElement = document.createElement('span')
    articleCreatedAtElement.classList.add('createdAt')

    articleBodyElement.appendChild(articleTitleElement)
    articleBodyElement.appendChild(articleContentElement)
    articleBodyElement.appendChild(articleCreatedAtElement)

    articleButtonElement = document.createElement('button')
    articleButtonElement.classList.add('bottomButton')

    articleElement.appendChild(articleBodyElement)
    articleElement.appendChild(articleButtonElement)

    // SimpleBar 始终挂在 articleBody（单一滚动宿主）。
    mountSimpleBar(articleBodyElement)
}

/**
 * 本函数用于将底部按钮切换为非激活态文案和行为
 * */
function resetToOpenArticleButton() {
    // 非激活态按钮：纯文本“开启文章”。
    articleButtonElement.className = 'bottomButton'
    articleButtonElement.replaceChildren()
    articleButtonElement.textContent = '开启文章'
    articleButtonElement.onclick = openArticle
}

/**
 * 本函数用于将底部按钮切换为激活态文案和行为
 * */
function resetToConcentrateButton() {
    // 激活态按钮：图标 + “专注目录”。
    articleButtonElement.className = 'bottomButton'
    articleButtonElement.replaceChildren()

    const buttonIconElement = document.createElement('i')
    buttonIconElement.classList.add('iconfont', 'icon-mulu')
    articleButtonElement.appendChild(buttonIconElement)

    const buttonLiteralElement = document.createElement('span')
    buttonLiteralElement.classList.add('literal')
    buttonLiteralElement.textContent = '专注目录'
    articleButtonElement.appendChild(buttonLiteralElement)

    articleButtonElement.onclick = concentrateCatalogue
}

/**
 * 本函数用于处理树型结构中li的点击事件
 * 1. 切换节点的折叠/展开状态
 * 2. 渲染节点对应的内容
 * @param {MouseEvent} event - 点击事件对象
 * */
function clickHandle(event) {
    const rowElement = event.target.closest('.row')
    if (rowElement === null) {
        return
    }

    // 找到row的父li元素
    const liElement = rowElement.closest('li')
    if (liElement === null) {
        return
    }

    // 切换节点的折叠/展开状态
    toggleFolder(liElement)

    // 修改当前渲染状态
    const targetId = Number(liElement.dataset.id)
    // Tips: 这里由于专注目录/恢复文章激活状态这2个操作设置的是行内样式
    // 会覆盖掉原有的样式 因此在切换节点时需要清除行内样式
    articleElement.style = ''
    catalogueElement.style = ''
    articleElement.classList.remove('hasMask')
    changeActiveNode(targetId)
}
