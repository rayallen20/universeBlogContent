import {marked} from "marked";
import {markedHighlight} from "marked-highlight";
import DOMPurify from "dompurify";
import hljs from "highlight.js";

// marked 负责把 Markdown 转为 HTML，启用常见 GFM 语法。
marked.setOptions({
    gfm: true,
    breaks: true,
})

// 在 marked 的代码块渲染阶段接入 highlight.js 语法高亮。
marked.use(markedHighlight({
    langPrefix: 'hljs language-',
    highlight(code, language) {
        // 若代码块显式声明且是已支持语言，则按声明语言高亮。
        if (language && hljs.getLanguage(language)) {
            return hljs.highlight(code, {language}).value
        }

        // 未声明语言时自动猜测，保证仍有可读的高亮效果。
        return hljs.highlightAuto(code).value
    },
}))

/**
 * 将 Markdown 文本渲染为安全 HTML。
 * 处理流程: marked 解析 -> highlight.js 高亮 -> DOMPurify 清洗。
 * @param {string} markdown - 原始 Markdown 文本
 * @returns {TrustedHTML} - 可直接用于 innerHTML 的安全 HTML 字符串
 * */
export function renderMarkdownToHtml(markdown) {
    // 先渲染，再做 sanitize，避免脚本/危险属性注入。
    const rawHtml = marked.parse(String(markdown || ''))
    return DOMPurify.sanitize(rawHtml, {
        USE_PROFILES: {html: true},
    })
}
