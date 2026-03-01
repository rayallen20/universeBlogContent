<template>
    <div ref="articleRef" class="article" :class="articleClass" :style="articleStyle">
        <div ref="articleBodyRef" class="articleBody">
            <ArticleActiveView v-if="phase === 'renderLeaf'" :active-node="activeNode" />
            <ArticleInactiveView v-else :active-node="activeNode" />
        </div>

        <FocusToggleButton
            v-if="phase === 'renderLeaf'"
            :is-focus-mode="isFocusMode"
            @toggle="onToggleFocus"
        />

        <button
            v-else
            class="bottomButton"
            @click="onOpenArticle"
        >
            开启文章
        </button>
    </div>
</template>

<script setup>
import {computed, ref} from 'vue'
import {useSimpleBar} from '../../composables/useSimpleBar'
import ArticleActiveView from './ArticleActiveView.vue'
import ArticleInactiveView from './ArticleInactiveView.vue'
import FocusToggleButton from './FocusToggleButton.vue'

const props = defineProps({
    phase: {
        type: String,
        required: true,
    },
    activeNode: {
        type: Object,
        default: null,
    },
    isFocusMode: {
        type: Boolean,
        required: true,
    },
    articleStyle: {
        type: Object,
        default: () => ({}),
    },
})

const emit = defineEmits(['open-article', 'toggle-focus'])

const articleRef = ref(null)
const articleBodyRef = ref(null)

const articleClass = computed(() => {
    return {
        articleActive: props.phase === 'renderLeaf',
        articleInactive: props.phase !== 'renderLeaf',
        hasMask: props.phase === 'renderLeaf' && props.isFocusMode,
    }
})

useSimpleBar(articleBodyRef, [
    () => props.phase,
    () => props.activeNode,
    () => props.isFocusMode,
])

function onOpenArticle() {
    emit('open-article')
}

function onToggleFocus(nextValue) {
    emit('toggle-focus', nextValue)
}
</script>
