import {nextTick, onBeforeUnmount, onMounted, watch} from 'vue'
import SimpleBar from 'simplebar'

/**
 * 在指定元素上绑定 SimpleBar，并在依赖变化时重算滚动尺寸。
 * @param {import('vue').Ref<HTMLElement|null>} elementRef - 目标元素 ref
 * @param {Array<import('vue').WatchSource<any>>} recalcSources - 触发重算的依赖
 * */
export function useSimpleBar(elementRef, recalcSources = []) {
    let instance = null

    const mount = () => {
        const element = elementRef.value
        if (element === null) {
            return
        }

        if (!element.hasAttribute('data-simplebar')) {
            element.setAttribute('data-simplebar', '')
        }

        instance = SimpleBar.instances?.get(element)
        if (!instance) {
            instance = new SimpleBar(element)
        }

        instance.recalculate()
    }

    const recalculate = () => {
        instance?.recalculate()
    }

    onMounted(async () => {
        await nextTick()
        mount()
    })

    if (recalcSources.length > 0) {
        watch(recalcSources, async () => {
            await nextTick()
            if (!instance) {
                mount()
                return
            }
            recalculate()
        }, { deep: true })
    }

    onBeforeUnmount(() => {
        const element = elementRef.value
        if (!element) {
            return
        }

        const inst = SimpleBar.instances?.get(element)
        if (inst) {
            inst.unMount()
        }
        instance = null
    })

    return {
        recalculate,
    }
}
