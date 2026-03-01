/**
 * 初始化默认折叠集合: 根节点展开，其余文件夹折叠。
 * @param {Object} node - 当前节点
 * @param {number} depth - 当前深度
 * @param {Set<number>} collapsed - 折叠 id 集合
 * */
export function initCollapsedIds(node, depth, collapsed) {
    if (node.type === 'folder' && depth >= 1) {
        collapsed.add(node.id)
    }

    if (Array.isArray(node.children)) {
        node.children.forEach(child => initCollapsedIds(child, depth + 1, collapsed))
    }
}

/**
 * DFS 查找目标节点以及根到目标父节点路径。
 * @param {Object} node - 当前节点
 * @param {number} targetId - 目标 id
 * @param {Array<Object>} ancestorStack - 祖先栈
 * @returns {{node: Object|null, path: Array<Object>}}
 * */
export function dfsFindNodeWithPath(node, targetId, ancestorStack = []) {
    if (node.id === targetId) {
        return {
            node,
            path: ancestorStack.slice(),
        }
    }

    if (node.type === 'folder' && Array.isArray(node.children)) {
        ancestorStack.push(node)

        for (const child of node.children) {
            const hit = dfsFindNodeWithPath(child, targetId, ancestorStack)
            if (hit.node !== null) {
                ancestorStack.pop()
                return hit
            }
        }

        ancestorStack.pop()
    }

    return {
        node: null,
        path: [],
    }
}

/**
 * 查找指定文件夹下的第一个叶子节点。
 * @param {Object} root - 根节点
 * @param {number} folderId - 文件夹 id
 * @returns {Object|null}
 * */
export function dfsFindFirstLeafNode(root, folderId) {
    const hit = dfsFindNodeWithPath(root, folderId, [])
    if (hit.node === null || hit.node.type !== 'folder' || !Array.isArray(hit.node.children)) {
        return null
    }

    return dfsFirstLeaf(hit.node)
}

function dfsFirstLeaf(node) {
    if (node.type === 'file') {
        return node
    }

    if (node.type === 'folder' && Array.isArray(node.children)) {
        for (const child of node.children) {
            const found = dfsFirstLeaf(child)
            if (found !== null) {
                return found
            }
        }
    }

    return null
}

/**
 * 在目录区域中确保目标节点可见。
 * @param {HTMLDivElement|null} catalogueElement - 目录容器
 * @param {number|null} targetNodeId - 目标节点 id
 * @param {{behavior: ScrollBehavior, block: 'center'|'nearest'}} options - 滚动参数
 * */
export function ensureNodeVisible(catalogueElement, targetNodeId, options) {
    if (catalogueElement === null || targetNodeId === null) {
        return
    }

    const targetLiElement = catalogueElement.querySelector(`.tree li.node[data-id="${targetNodeId}"]`)
    if (targetLiElement === null) {
        return
    }

    const scrollElement = catalogueElement.querySelector('.simplebar-content-wrapper')
    if (scrollElement === null) {
        targetLiElement.scrollIntoView({ behavior: options.behavior, block: options.block, inline: 'nearest' })
        return
    }

    const targetRect = targetLiElement.getBoundingClientRect()
    const wrapRect = scrollElement.getBoundingClientRect()
    if (targetRect.top >= wrapRect.top && targetRect.bottom <= wrapRect.bottom) {
        return
    }

    const currentTop = scrollElement.scrollTop
    const offsetTop = targetRect.top - wrapRect.top

    let targetTop = currentTop + offsetTop
    if (options.block === 'center') {
        targetTop = targetTop - (wrapRect.height / 2) + (targetRect.height / 2)
    }

    if (options.block === 'nearest') {
        if (targetRect.top < wrapRect.top) {
            targetTop = currentTop + (targetRect.top - wrapRect.top)
        } else if (targetRect.bottom > wrapRect.bottom) {
            targetTop = currentTop + (targetRect.bottom - wrapRect.bottom)
        }
    }

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches

    scrollElement.scrollTo({
        top: Math.max(0, targetTop),
        behavior: prefersReduced ? 'auto' : options.behavior,
    })
}
