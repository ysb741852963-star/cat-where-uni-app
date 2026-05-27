<script setup lang="ts">
import { ref } from 'vue'
import { t } from '@/i18n'

const emit = defineEmits(['back', 'chat', 'to-cat-detail'])


const user = ref({
  name: '阿花',
  initial: '阿',
  gradient: 'linear-gradient(135deg, var(--primary-light), var(--primary))',
  posts: 5,
  follows: 128,
  bio: '爱猫人士 · 关注了 28 只猫猫'
})

const posts = ref([
  { id: 1, title: '橘猫"大橘"', desc: '很亲人，看起来很健康，胃口很好', time: '2小时前', likes: 12, icon: '/static/cat1.png' },
  { id: 2, title: '狸花猫', desc: '最近精神不太好，需要关注', time: '昨天', likes: 5, icon: '/static/cat2.png' },
  { id: 3, title: '奶牛猫', desc: '后腿好像受伤了，需要救助', time: '3天前', likes: 23, icon: '/static/cat3.png' }
])

const isLoadingPosts = ref(false)
const hasMorePosts = ref(true)
const pullDistance = ref(0)
const isPullingUp = ref(false)
const startY = ref(0)
const wasAtBottom = ref(false)

function loadMorePosts() {
  if (isLoadingPosts.value || !hasMorePosts.value) return
  isLoadingPosts.value = true
  setTimeout(() => {
    const newPosts = [
      { id: Date.now(), title: '新猫咪', desc: '新发布的猫咪', time: '刚刚', likes: 0, icon: '/static/cat1.png' }
    ]
    posts.value.push(...newPosts)
    if (posts.value.length >= 10) {
      hasMorePosts.value = false
    }
    isLoadingPosts.value = false
  }, 1000)
}

function onScroll(e: Event) {
  const target = e.target as HTMLElement
  const scrollTop = target.scrollTop
  const scrollHeight = target.scrollHeight
  const clientHeight = target.clientHeight
  const distanceToBottom = scrollHeight - scrollTop - clientHeight

  // Auto-load when scrolled near bottom
  if (distanceToBottom <= 100 && !isLoadingPosts.value && hasMorePosts.value) {
    loadMorePosts()
  }

  // Track if at bottom
  if (distanceToBottom <= 10) {
    wasAtBottom.value = true
  } else {
    wasAtBottom.value = false
  }
}

function onTouchStart(e: TouchEvent) {
  startY.value = e.touches[0].clientY
}

function onTouchMove(e: TouchEvent) {
  const target = e.target as HTMLElement
  const scrollTop = target.scrollTop
  const scrollHeight = target.scrollHeight
  const clientHeight = target.clientHeight
  const currentY = e.touches[0].clientY
  const deltaY = currentY - startY.value
  const distanceToBottom = scrollHeight - scrollTop - clientHeight

  // At bottom when distanceToBottom <= 10
  if (distanceToBottom <= 10) {
    wasAtBottom.value = true
  }

  // Pull to load more when at bottom and pulling up
  if (wasAtBottom.value && deltaY < 0 && hasMorePosts.value && !isLoadingPosts.value) {
    e.preventDefault()
    pullDistance.value = Math.abs(deltaY) * 0.3
    isPullingUp.value = true
  } else {
    pullDistance.value = 0
    isPullingUp.value = false
  }
}

function onTouchEnd() {
  const pullDist = pullDistance.value
  const shouldLoad = isPullingUp.value && pullDist > 30 && hasMorePosts.value

  // Reset pull effect
  pullDistance.value = 0
  isPullingUp.value = false

  if (shouldLoad) {
    loadMorePosts()
  }
}

function goBack() {
  emit('back')
}

function startChat() {
  emit('chat')
}

function viewCatDetail() {
  emit('to-cat-detail')
}
</script>

<template>
  <div class="user-profile-page">
    <div class="user-profile-header">
      <div class="user-profile-bg"></div>
      <div class="back-btn" @click="goBack">←</div>
      <div class="user-profile-avatar" :style="{ background: user.gradient }">
        {{ user.initial }}
      </div>
    </div>

    <div class="user-profile-info-section">
      <div class="user-profile-info">
        <div class="user-profile-name-row">
          <span class="user-profile-name">{{ user.name }}</span>
          <button type="button" class="btn btn-primary user-profile-msg-btn" @click="startChat">
            {{ t('userProfile.sendMessage') }}
          </button>
        </div>
        <span class="user-profile-bio">{{ user.bio }}</span>
      </div>

      <div class="user-profile-stats">
        <div class="user-profile-stat">
          <span class="user-profile-stat-value">{{ user.posts }}</span>
          <span class="user-profile-stat-label">{{ t('userProfile.posts') }}</span>
        </div>
        <div class="user-profile-stat">
          <span class="user-profile-stat-value">{{ user.follows }}</span>
          <span class="user-profile-stat-label">{{ t('userProfile.follows') }}</span>
        </div>
      </div>
    </div>

    <div class="user-profile-posts-section" @scroll="onScroll" @touchstart="onTouchStart" @touchmove="onTouchMove" @touchend="onTouchEnd">
      <div class="user-profile-posts-inner" :style="isPullingUp ? { transform: `translateY(${-pullDistance}px)` } : {}">
        <div class="user-profile-posts">
          <span class="user-profile-posts-title">他的发布</span>
          <div class="post-item" v-for="post in posts" :key="post.id" @click="viewCatDetail">
            <div class="post-item-image">
              <div class="post-item-icon-placeholder">{{ post.title.charAt(0) }}</div>
            </div>
            <div class="post-item-content">
              <span class="post-item-title">{{ post.title }}</span>
              <span class="post-item-desc">{{ post.desc }}</span>
              <div class="post-item-meta">
                <span>{{ post.time }}</span>
                <span><img src="/static/ico/dianzan.png" class="icon-img-sm" alt="">{{ post.likes }}</span>
              </div>
            </div>
          </div>

          <div class="load-more">
            <span v-if="isLoadingPosts" class="load-more-text loading">加载中...</span>
            <span v-else-if="!hasMorePosts" class="load-more-text no-more">已经到底啦</span>
            <span v-else-if="pullDistance > 20" class="load-more-text loading">释放加载更多...</span>
            <span v-else class="load-more-text">上拉加载更多</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.user-profile-page {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--background);
}

.user-profile-header {
  position: relative;
}

.user-profile-bg {
  width: 100%;
  height: 160px;
  background: linear-gradient(135deg, var(--primary-light) 0%, var(--primary) 100%);
}

.user-profile-avatar {
  position: absolute;
  bottom: -40px;
  left: 50%;
  transform: translateX(-50%);
  width: 80px;
  height: 80px;
  border-radius: 50%;
  border: 4px solid var(--card);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 32px;
}

.back-btn {
  position: absolute;
  top: 8px;
  left: 8px;
  width: 36px;
  height: 36px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.user-profile-info-section {
  background: var(--card);
  padding: 16px;
}

.user-profile-posts-section {
  flex: 1;
  overflow-y: auto;
  background: var(--background);
  overscroll-behavior-y: none;
  -webkit-overflow-scrolling: touch;
}

.user-profile-posts-inner {
  will-change: transform;
}

.user-profile-info {
  text-align: center;
  padding-top: 16px;
}

.user-profile-name-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-bottom: 4px;
}

.user-profile-name {
  font-size: 20px;
  font-weight: 600;
}

.user-profile-msg-btn {
  height: 24px;
  padding: 0 10px;
  font-size: 11px;
}

.user-profile-bio {
  font-size: 12px;
  color: var(--text-caption);
  margin-bottom: 16px;
}

.user-profile-stats {
  display: flex;
  justify-content: center;
  gap: 48px;
  padding: 16px 0;
}

.user-profile-stat {
  text-align: center;
}

.user-profile-stat-value {
  font-size: 18px;
  font-weight: 600;
  color: var(--primary);
}

.user-profile-stat-label {
  font-size: 12px;
  color: var(--text-caption);
}

.user-profile-posts {
  background: var(--card);
  padding: 16px;
}

.user-profile-posts-title {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 12px;
  display: block;
}

.post-item {
  display: flex;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid var(--divider);
}

.post-item:last-child {
  border-bottom: none;
}

.post-item-image {
  width: 60px;
  height: 60px;
  background: var(--divider);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.post-item-icon {
  width: 40px;
  height: 40px;
}

.post-item-icon-placeholder {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  background: var(--divider);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.post-item-content {
  flex: 1;
}

.post-item-title {
  font-size: 14px;
  font-weight: 500;
  display: block;
  margin-bottom: 2px;
}

.post-item-desc {
  font-size: 12px;
  color: var(--text-secondary);
  display: block;
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.post-item-meta {
  display: flex;
  gap: 12px;
  font-size: 11px;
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