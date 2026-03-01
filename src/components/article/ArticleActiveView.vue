<template>
    <template v-if="activeNode">
        <h2 class="title">
            <div class="leftTrapezoid"></div>
            <div class="literal">{{ activeNode.name }}</div>
        </h2>

        <div class="articleContent markdown-body" v-html="articleHtml"></div>

        <span class="createdAt">{{ activeNode.createdAt }}</span>
    </template>
</template>

<script setup>
import {computed} from 'vue'
import {renderMarkdownToHtml} from '../../composables/markdownRenderer'

const props = defineProps({
    activeNode: {
        type: Object,
        default: null,
    },
})

const articleHtml = computed(() => {
    if (!props.activeNode) {
        return ''
    }
    return renderMarkdownToHtml(getLeafMarkdownContent(props.activeNode))
})

/**
 * 获取叶子节点 Markdown 文本。
 * @param {Object} node - 当前叶子节点
 * @returns {string}
 * */
function getLeafMarkdownContent(node) {
    if (typeof node.content === 'string' && node.content.trim() !== '') {
        return node.content
    }

    const sectionList = []
    for (let index = 1; index <= 12; index++) {
        sectionList.push(`### 示例章节 ${index}

这是第 ${index} 段示例正文，用于验证右侧文章区在长内容场景下的滚动行为是否正常，包含普通段落、列表、引用和代码块。

- 要点 A：滚动条轨道与滑块的渐变样式
- 要点 B：内容区和底部按钮的遮挡关系
- 要点 C：专注目录/恢复文章状态切换后的滚动条是否仍生效

> 这是第 ${index} 段引用内容，用来观察块级元素的间距与排版。

\`\`\`js
const chapter = ${index}
const title = '章节-' + chapter
const nodeName = '${node.name}'
console.log({ chapter, title, nodeName })
\`\`\`
`)
    }

    return `## ${node.name}

这是示例 Markdown 长文档，后续可以直接替换为真实文章正文。

### 当前节点信息

- 名称：${node.name}
- 创建时间：${node.createdAt}
- 节点 ID：${node.id}

> 目录区交互保持不变，右侧统一使用 \`.articleBody\` 作为滚动宿主。

\`\`\`js
const articleNode = {
    id: ${node.id},
    name: '${node.name}'
}
\`\`\`

${sectionList.join('\n\n')}
`
}
</script>
