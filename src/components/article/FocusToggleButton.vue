<template>
    <button :class="buttonClass" @click="onClick">
        <template v-if="isFocusMode">
            开启文章
        </template>
        <template v-else>
            <i class="iconfont icon-mulu"></i>
            <span class="literal">专注目录</span>
        </template>
    </button>
</template>

<script setup>
import {computed} from 'vue'

const props = defineProps({
    isFocusMode: {
        type: Boolean,
        required: true,
    },
})

const emit = defineEmits(['toggle'])

const buttonClass = computed(() => props.isFocusMode ? 'hasMaskButton' : 'bottomButton')

function onClick() {
    emit('toggle', !props.isFocusMode)
}
</script>
