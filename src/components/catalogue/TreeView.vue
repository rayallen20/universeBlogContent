<template>
    <ul class="tree">
        <TreeNode :node="root" :depth="0" :is-collapsed="isCollapsed" />
    </ul>
</template>

<script setup>
import TreeNode from './TreeNode.vue'

defineProps({
    root: {
        type: Object,
        required: true,
    },
    isCollapsed: {
        type: Function,
        required: true,
    },
})
</script>
