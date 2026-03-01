<template>
    <li
        class="node"
        :class="[`node_${node.type}`, { isCollapsed: collapsed, animating: animating }]"
        :data-id="String(node.id)"
        :style="{ '--depth': String(depth) }"
    >
        <div class="row" :class="rowClass" :style="{ paddingLeft: `${depth * 21}px` }">
            <template v-if="depth === 0">
                <div class="leftTrapezoid"></div>
                <span class="literal">{{ node.name }}</span>
            </template>

            <template v-else-if="node.type === 'folder'">
                <i class="iconfont icon-right"></i>
                <span class="literal">{{ node.name }}</span>
            </template>

            <template v-else>
                <i class="iconfont icon-file"></i>
                <span class="literal">{{ node.name }}</span>
            </template>
        </div>

        <ul v-if="hasChildren" class="children">
            <TreeNode
                v-for="child in node.children"
                :key="child.id"
                :node="child"
                :depth="depth + 1"
                :is-collapsed="isCollapsed"
                :is-animating="isAnimating"
            />
        </ul>
    </li>
</template>

<script setup>
import {computed} from 'vue'

const props = defineProps({
    node: {
        type: Object,
        required: true,
    },
    depth: {
        type: Number,
        required: true,
    },
    isCollapsed: {
        type: Function,
        required: true,
    },
    isAnimating: {
        type: Function,
        required: true,
    },
})

const hasChildren = computed(() => Array.isArray(props.node.children) && props.node.children.length > 0)
const collapsed = computed(() => props.node.type === 'folder' && props.isCollapsed(props.node.id))
const animating = computed(() => props.node.type === 'folder' && props.isAnimating(props.node.id))
const rowClass = computed(() => {
    if (props.depth === 0) {
        return 'primaryRow'
    }

    if (props.node.type === 'folder') {
        return 'folderRow'
    }

    return 'fileRow'
})
</script>
