import { ref } from 'vue'

export function usePullUp(options: {
  onLoadMore?: () => void
  hasMore?: () => boolean
  isLoading?: () => boolean
}) {
  const pullDistance = ref(0)
  const isPullingUp = ref(false)
  const startY = ref(0)
  const scrollTarget = ref<HTMLElement | null>(null)

  function onScroll(e: Event) {
    const target = e.target as HTMLElement
    scrollTarget.value = target
    const scrollTop = target.scrollTop
    const scrollHeight = target.scrollHeight
    const clientHeight = target.clientHeight
    const distanceToBottom = scrollHeight - scrollTop - clientHeight

    const hasMoreVal = options.hasMore?.() ?? true
    const isLoadingVal = options.isLoading?.() ?? false

    // 滚动到底部附近时触发加载
    if (distanceToBottom <= 10 && !isLoadingVal && hasMoreVal) {
      options.onLoadMore?.()
    }
  }

  function onTouchStart(e: TouchEvent) {
    startY.value = e.touches[0].clientY
  }

  function onTouchMove(e: TouchEvent) {
    const target = e.target as HTMLElement
    scrollTarget.value = target
    const scrollTop = target.scrollTop
    const scrollHeight = target.scrollHeight
    const clientHeight = target.clientHeight
    const currentY = e.touches[0].clientY
    const deltaY = currentY - startY.value
    const distanceToBottom = scrollHeight - scrollTop - clientHeight

    const hasMoreVal = options.hasMore?.() ?? true
    const isLoadingVal = options.isLoading?.() ?? false

    // 拖动效果只在底部且向上拉时触发，且只有在没有更多内容或正在加载时
    if (distanceToBottom <= 10 && deltaY < 0 && (!hasMoreVal || isLoadingVal)) {
      e.preventDefault()
      pullDistance.value = Math.abs(deltaY) * 0.3
      isPullingUp.value = true
    } else {
      pullDistance.value = 0
      isPullingUp.value = false
    }
  }

  function onTouchEnd() {
    const hasMoreVal = options.hasMore?.() ?? true
    const isLoadingVal = options.isLoading?.() ?? false

    // 释放后触发加载（仅当有更多内容且未在加载中）
    if (isPullingUp.value && pullDistance.value > 30 && hasMoreVal && !isLoadingVal) {
      options.onLoadMore?.()
    }
    pullDistance.value = 0
    isPullingUp.value = false
  }

  return {
    pullDistance,
    isPullingUp,
    onScroll,
    onTouchStart,
    onTouchMove,
    onTouchEnd
  }
}
