<template>
    <div
        ref="catalogueRef"
        class="catalogue"
        :class="catalogueClass"
        :style="catalogueStyle"
        @click="onCatalogueClick"
    >
        <h3>目录&nbsp;Contact</h3>
        <TreeView
            :root="treeData"
            :is-collapsed="isCollapsed"
            :is-animating="isAnimating"
        />
    </div>
</template>

<script setup>
import {computed, nextTick, ref} from 'vue'
import TreeView from './TreeView.vue'
import {useSimpleBar} from '../../composables/useSimpleBar'

const props = defineProps({
    treeData: {
        type: Object,
        required: true,
    },
    phase: {
        type: String,
        required: true,
    },
    isCollapsed: {
        type: Function,
        required: true,
    },
    onSelectNode: {
        type: Function,
        required: true,
    },
    onToggleFolder: {
        type: Function,
        required: true,
    },
    catalogueStyle: {
        type: Object,
        default: () => ({}),
    },
})

const catalogueRef = ref(null)
const animatingIdSet = ref(new Set())

const catalogueClass = computed(() => {
    return props.phase === 'renderLeaf' ? 'catalogueInactive' : 'catalogueActive'
})

const {recalculate} = useSimpleBar(catalogueRef, [() => props.phase])

function onCatalogueClick(event) {
    const rowElement = event.target.closest('.row')
    if (rowElement === null) {
        return
    }

    const liElement = rowElement.closest('li.node')
    if (liElement === null) {
        return
    }

    const targetId = Number(liElement.dataset.id)
    if (liElement.classList.contains('node_folder')) {
        animateFolderToggle(liElement, targetId)
    }

    props.onSelectNode(targetId)
}

async function animateFolderToggle(liElement, folderId) {
    addAnimating(folderId)
    await nextTick()

    const childrenElement = liElement.querySelector(':scope > ul.children')
    if (childrenElement === null) {
        props.onToggleFolder(folderId)
        await nextTick()
        recalculate()
        removeAnimating(folderId)
        return
    }

    const collapsed = props.isCollapsed(folderId)

    if (collapsed) {
        props.onToggleFolder(folderId)
        await nextTick()

        childrenElement.style.height = '0px'
        childrenElement.offsetHeight
        childrenElement.style.height = `${childrenElement.scrollHeight}px`

        const onEnd = (event) => {
            if (event.propertyName !== 'height') {
                return
            }
            childrenElement.style.height = 'auto'
            removeAnimating(folderId)
            childrenElement.removeEventListener('transitionend', onEnd)
        }

        childrenElement.addEventListener('transitionend', onEnd)
        await nextTick()
        recalculate()
        return
    }

    childrenElement.style.height = `${childrenElement.scrollHeight}px`
    childrenElement.offsetHeight

    props.onToggleFolder(folderId)
    await nextTick()

    childrenElement.style.height = '0px'

    const onEnd = (event) => {
        if (event.propertyName !== 'height') {
            return
        }
        removeAnimating(folderId)
        childrenElement.removeEventListener('transitionend', onEnd)
    }

    childrenElement.addEventListener('transitionend', onEnd)
    await nextTick()
    recalculate()
}

function isAnimating(folderId) {
    return animatingIdSet.value.has(folderId)
}

function addAnimating(folderId) {
    const nextSet = new Set(animatingIdSet.value)
    nextSet.add(folderId)
    animatingIdSet.value = nextSet
}

function removeAnimating(folderId) {
    const nextSet = new Set(animatingIdSet.value)
    nextSet.delete(folderId)
    animatingIdSet.value = nextSet
}

function getCatalogueElement() {
    return catalogueRef.value
}

defineExpose({
    getCatalogueElement,
})
</script>
