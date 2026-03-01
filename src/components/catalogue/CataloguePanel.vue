<template>
    <div
        ref="catalogueRef"
        class="catalogue"
        :class="catalogueClass"
        :style="catalogueStyle"
        @click="onCatalogueClick"
    >
        <h3>目录&nbsp;Contact</h3>
        <TreeView :root="treeData" :is-collapsed="isCollapsed" />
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
    const childrenElement = liElement.querySelector(':scope > ul.children')
    if (childrenElement === null) {
        props.onToggleFolder(folderId)
        await nextTick()
        recalculate()
        return
    }

    const collapsed = props.isCollapsed(folderId)
    liElement.classList.add('animating')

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
            liElement.classList.remove('animating')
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
        liElement.classList.remove('animating')
        childrenElement.removeEventListener('transitionend', onEnd)
    }

    childrenElement.addEventListener('transitionend', onEnd)
    await nextTick()
    recalculate()
}

function getCatalogueElement() {
    return catalogueRef.value
}

defineExpose({
    getCatalogueElement,
})
</script>
