<template>
    <div class="header">
        <a href="#">
            <span class="iconfont icon-left"></span>
            <span class="literal">返回太阳系</span>
        </a>
        <h2>{{ title }}</h2>
    </div>
</template>

<script setup>
defineProps({
    title: {
        type: String,
        required: true,
    },
})
</script>
