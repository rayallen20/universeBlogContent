<template>
    <div class="appRoot">
        <HeaderBar :title="pageTitle" />

        <MainSplitLayout>
            <template #catalogue>
                <CataloguePanel
                    ref="cataloguePanelRef"
                    :tree-data="treeData"
                    :phase="phase"
                    :is-collapsed="isCollapsed"
                    :on-select-node="onSelectNode"
                    :on-toggle-folder="toggleFolder"
                    :catalogue-style="catalogueStyle"
                />
            </template>

            <template #article>
                <ArticlePanel
                    :phase="phase"
                    :active-node="activeNode"
                    :is-focus-mode="isCatalogueFocusMode"
                    :article-style="articleStyle"
                    @open-article="onOpenArticle"
                    @toggle-focus="setCatalogueFocusMode"
                />
            </template>
        </MainSplitLayout>
    </div>
</template>

<script setup>
import {computed, nextTick, ref} from 'vue'
import HeaderBar from './components/layout/HeaderBar.vue'
import MainSplitLayout from './components/layout/MainSplitLayout.vue'
import CataloguePanel from './components/catalogue/CataloguePanel.vue'
import ArticlePanel from './components/article/ArticlePanel.vue'
import {treeData} from './data/treeData'
import {useBlogState} from './composables/useBlogState'
import {ensureNodeVisible} from './composables/useTreeTraversal'

const {
    activeNode,
    phase,
    pageTitle,
    isCatalogueFocusMode,
    selectNode,
    isCollapsed,
    toggleFolder,
    openFirstLeafFromActiveFolder,
    setCatalogueFocusMode,
} = useBlogState(treeData)

const cataloguePanelRef = ref(null)

const catalogueStyle = computed(() => {
    if (phase.value === 'renderLeaf' && isCatalogueFocusMode.value) {
        return {
            width: '70%',
            opacity: '1',
            pointerEvents: 'auto',
        }
    }

    return {}
})

const articleStyle = computed(() => {
    if (phase.value === 'renderLeaf' && isCatalogueFocusMode.value) {
        return {
            width: 'calc(100% - 70% - 31px)',
            pointerEvents: 'none',
        }
    }

    return {}
})

function onSelectNode(targetId) {
    selectNode(targetId)
}

async function onOpenArticle() {
    const { focusFolderId } = openFirstLeafFromActiveFolder()
    if (focusFolderId === null) {
        return
    }

    await nextTick()

    const catalogueElement = cataloguePanelRef.value?.getCatalogueElement?.() || null
    ensureNodeVisible(catalogueElement, focusFolderId, {
        behavior: 'smooth',
        block: 'center',
    })
}
</script>

<style>
#app,
.appRoot {
    height: 100%;
}

.appRoot {
    display: flex;
    flex-direction: column;
}
</style>
