<template>
    <template v-if="activeNode">
        <h2 class="title">{{ activeNode.name }}</h2>
        <div class="articleContent content">{{ activeNode.intro }}</div>
        <span class="createdAt">{{ activeNode.createdAt }}</span>
    </template>
</template>

<script setup>
defineProps({
    activeNode: {
        type: Object,
        default: null,
    },
})
</script>
