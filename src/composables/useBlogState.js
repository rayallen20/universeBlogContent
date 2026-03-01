import {computed, ref} from 'vue'
import {dfsFindFirstLeafNode, dfsFindNodeWithPath, initCollapsedIds} from './useTreeTraversal'

/**
 * 统一管理博客页面业务状态。
 * @param {Object} treeData - 树根数据
 * */
export function useBlogState(treeData) {
    const activeNodeId = ref(treeData.id)
    const isCatalogueFocusMode = ref(false)

    const initialCollapsed = new Set()
    initCollapsedIds(treeData, 0, initialCollapsed)
    const collapsedIdSet = ref(initialCollapsed)

    const activeHit = computed(() => dfsFindNodeWithPath(treeData, activeNodeId.value, []))
    const activeNode = computed(() => activeHit.value.node)
    const rootToActivePath = computed(() => activeHit.value.path)

    const phase = computed(() => {
        if (!activeNode.value) {
            return 'renderNonleaf'
        }
        return activeNode.value.type === 'file' ? 'renderLeaf' : 'renderNonleaf'
    })

    const pageTitle = computed(() => {
        if (!activeNode.value) {
            return ''
        }

        if (rootToActivePath.value.length === 0) {
            return activeNode.value.name
        }

        return `${rootToActivePath.value.map(node => node.name).join('/')}/${activeNode.value.name}`
    })

    function selectNode(targetId) {
        activeNodeId.value = targetId
        isCatalogueFocusMode.value = false
    }

    function isCollapsed(folderId) {
        return collapsedIdSet.value.has(folderId)
    }

    function toggleFolder(folderId) {
        const nextSet = new Set(collapsedIdSet.value)
        if (nextSet.has(folderId)) {
            nextSet.delete(folderId)
        } else {
            nextSet.add(folderId)
        }
        collapsedIdSet.value = nextSet
    }

    function expandPath(pathNodes) {
        if (!Array.isArray(pathNodes) || pathNodes.length === 0) {
            return
        }

        const nextSet = new Set(collapsedIdSet.value)
        pathNodes.forEach(pathNode => {
            if (pathNode.type === 'folder') {
                nextSet.delete(pathNode.id)
            }
        })
        collapsedIdSet.value = nextSet
    }

    function openFirstLeafFromActiveFolder() {
        if (!activeNode.value || activeNode.value.type !== 'folder') {
            return {
                openedLeafId: null,
                focusFolderId: null,
            }
        }

        const leafNode = dfsFindFirstLeafNode(treeData, activeNode.value.id)
        if (leafNode === null) {
            return {
                openedLeafId: null,
                focusFolderId: null,
            }
        }

        activeNodeId.value = leafNode.id
        isCatalogueFocusMode.value = false

        const hit = dfsFindNodeWithPath(treeData, leafNode.id, [])
        expandPath(hit.path)

        const focusFolderId = hit.path.length ? hit.path[hit.path.length - 1].id : null

        return {
            openedLeafId: leafNode.id,
            focusFolderId,
        }
    }

    function setCatalogueFocusMode(value) {
        isCatalogueFocusMode.value = Boolean(value)
    }

    return {
        activeNode,
        rootToActivePath,
        phase,
        pageTitle,
        isCatalogueFocusMode,
        collapsedIdSet,
        selectNode,
        isCollapsed,
        toggleFolder,
        expandPath,
        openFirstLeafFromActiveFolder,
        setCatalogueFocusMode,
    }
}
