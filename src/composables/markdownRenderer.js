import {marked} from 'marked'
import {markedHighlight} from 'marked-highlight'
import DOMPurify from 'dompurify'
import hljs from 'highlight.js'

marked.setOptions({
    gfm: true,
    breaks: true,
})

marked.use(markedHighlight({
    langPrefix: 'hljs language-',
    highlight(code, language) {
        if (language && hljs.getLanguage(language)) {
            return hljs.highlight(code, { language }).value
        }

        return hljs.highlightAuto(code).value
    },
}))

/**
 * 将 Markdown 文本渲染为安全 HTML。
 * @param {string} markdown - 原始 Markdown 文本
 * @returns {string}
 * */
export function renderMarkdownToHtml(markdown) {
    const rawHtml = marked.parse(String(markdown || ''))
    return DOMPurify.sanitize(rawHtml, {
        USE_PROFILES: { html: true },
    })
}
