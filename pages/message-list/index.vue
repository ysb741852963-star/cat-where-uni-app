<script setup lang="ts">
import { ref } from 'vue'
import { usePullUp } from '@/composables/usePullUp'

const conversations = ref([
  {
    id: 1,
    user: { name: '阿花', initial: '阿' },
    lastMessage: '那只橘猫最近怎么样了？',
    lastTime: '10:31',
    unread: 2
  },
  {
    id: 2,
    user: { name: '志愿者小志', initial: '志' },
    lastMessage: '好的，谢谢分享',
    lastTime: '昨天',
    unread: 0
  },
  {
    id: 3,
    user: { name: '邻居老王', initial: '王' },
    lastMessage: '经常看到它，很温顺的一只猫',
    lastTime: '3天前',
    unread: 0
  }
])

const isLoading = ref(false)
const hasMore = ref(true)

const { pullDistance, isPullingUp, onScroll, onTouchStart, onTouchMove, onTouchEnd } = usePullUp({
  hasMore: () => hasMore.value,
  isLoading: () => isLoading.value,
  onLoadMore: () => loadMore()
})

function loadMore() {
  if (isLoading.value || !hasMore.value) return
  isLoading.value = true
  setTimeout(() => {
    const newConvs = [
      { id: Date.now(), user: { name: '新用户', initial: '新' }, lastMessage: '新消息', lastTime: '刚刚', unread: 0 }
    ]
    conversations.value.push(...newConvs)
    if (conversations.value.length >= 10) {
      hasMore.value = false
    }
    isLoading.value = false
  }, 1000)
}

function openChat(userId: number) {
  uni.navigateTo({ url: '/pages/chat-detail/index' })
}
</script>

<template>
  <div class="message-list-page">
    <div class="nav-bar">
      <div class="nav-btn"></div>
      <span class="nav-bar-title">私信</span>
      <div class="nav-btn"></div>
    </div>

    <div class="conversation-list" @scroll="onScroll" @touchstart="onTouchStart" @touchmove="onTouchMove" @touchend="onTouchEnd">
      <div class="conversation-list-inner" :style="{ transform: isPullingUp ? `translateY(${-pullDistance}px)` : 'none' }">
        <div
          class="conversation-item"
          v-for="conv in conversations"
          :key="conv.id"
          @click="openChat(conv.id)"
        >
          <div class="conversation-avatar">
            {{ conv.user.initial }}
            <span class="unread-badge" v-if="conv.unread > 0">{{ conv.unread }}</span>
          </div>
          <div class="conversation-content">
            <div class="conversation-header">
              <span class="conversation-name">{{ conv.user.name }}</span>
              <span class="conversation-time">{{ conv.lastTime }}</span>
            </div>
            <div class="conversation-preview">{{ conv.lastMessage }}</div>
          </div>
        </div>

        <div class="load-more">
          <span v-if="isLoading" class="load-more-text loading">加载中...</span>
          <span v-else-if="!hasMore" class="load-more-text no-more">已经到底啦</span>
          <span v-else-if="pullDistance > 20" class="load-more-text loading">释放加载更多...</span>
          <span v-else class="load-more-text">上拉加载更多</span>
        </div>
      </div>
    </div>

    <div class="empty-state" v-if="conversations.length === 0">
      <div class="empty-icon">💬</div>
      <div class="empty-text">暂无私信</div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.message-list-page {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--background);
}

.nav-bar {
  height: 44px;
  min-height: 44px;
  background: var(--card);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  border-bottom: 1px solid var(--border);
}

.conversation-list {
  flex: 1;
  overflow-y: auto;
  overscroll-behavior-y: none;
  -webkit-overflow-scrolling: touch;
}

.conversation-list-inner {
  will-change: transform;
}

.conversation-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  background: var(--card);
  border-bottom: 1px solid var(--divider);
  cursor: pointer;
}

.conversation-item:active {
  background: var(--divider);
}

.conversation-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--primary-light), var(--primary));
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 18px;
  position: relative;
  flex-shrink: 0;
}

.unread-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  background: #F44336;
  color: white;
  font-size: 11px;
  font-weight: 600;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.conversation-content {
  flex: 1;
  overflow: hidden;
}

.conversation-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.conversation-name {
  font-size: 15px;
  font-weight: 500;
}

.conversation-time {
  font-size: 12px;
  color: var(--text-caption);
}

.conversation-preview {
  font-size: 13px;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.empty-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.empty-icon {
  font-size: 48px;
  opacity: 0.5;
}

.empty-text {
  font-size: 14px;
  color: var(--text-caption);
}

.load-more {
  padding: 16px;
  text-align: center;
}

.load-more-text {
  font-size: 12px;
  color: var(--text-caption);
}

.load-more-text.loading {
  color: var(--primary);
}

.load-more-text.loading::after {
  content: '';
  display: inline-block;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--primary);
  margin-left: 6px;
  vertical-align: middle;
  animation: loading-dot 1.4s infinite;
}

.load-more-text.loading::before {
  content: '';
  display: inline-block;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--primary);
  margin-right: 6px;
  vertical-align: middle;
  animation: loading-dot 1.4s infinite 0.2s;
}

@keyframes loading-dot {
  0%, 80%, 100% {
    opacity: 0.3;
    transform: scale(0.8);
  }
  40% {
    opacity: 1;
    transform: scale(1.2);
  }
}

.load-more-text.no-more {
  color: var(--text-caption);
}
</style>
