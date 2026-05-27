<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

const filters = ['全部', '健康', '需关注', '受伤']
const activeFilter = ref(0)

interface Cat {
  id: number
  description: string
  status: string
  statusText: string
  publisher: { name: string; initial: string }
  location: string
  likes: number
  follows: number
  followed: boolean
  liked: boolean
  color: string
}

const cats = ref<Cat[]>([
  {
    id: 1,
    description: '很亲人，看起来很健康，胃口很好，经常在楼下溜达',
    status: 'healthy',
    statusText: '健康',
    publisher: { name: '阿花', initial: '阿' },
    location: '滨海首府',
    likes: 12,
    follows: 128,
    followed: false,
    liked: false,
    color: '#FFE0B2'
  },
  {
    id: 2,
    description: '最近精神不太好，不怎么吃东西，需要关注一下',
    status: 'needsAttention',
    statusText: '需关注',
    publisher: { name: '志愿者小志', initial: '志' },
    location: '滨海首府',
    likes: 5,
    follows: 45,
    followed: false,
    liked: false,
    color: '#E0E0E0'
  },
  {
    id: 3,
    description: '后腿好像受伤了，走路有点跛，需要救助',
    status: 'injured',
    statusText: '受伤',
    publisher: { name: '邻居老王', initial: '王' },
    location: '滨海花园',
    likes: 23,
    follows: 89,
    followed: false,
    liked: false,
    color: '#FFCDD2'
  },
  {
    id: 4,
    description: '很漂亮的三花妹妹，很温顺',
    status: 'healthy',
    statusText: '健康',
    publisher: { name: '爱猫人士', initial: '用' },
    location: '商业街',
    likes: 18,
    follows: 56,
    followed: false,
    liked: false,
    color: '#F5F5F5'
  },
  {
    id: 5,
    description: '很干净的小白猫，喜欢晒太阳',
    status: 'healthy',
    statusText: '健康',
    publisher: { name: '小明', initial: '明' },
    location: '公园',
    likes: 8,
    follows: 32,
    followed: false,
    liked: false,
    color: '#FFFFFF'
  }
])

const filteredCats = computed(() => {
  if (activeFilter.value === 0) return cats.value
  const statusMap = ['healthy', 'needsAttention', 'injured']
  return cats.value.filter(cat => cat.status === statusMap[activeFilter.value - 1])
})

const isLoading = ref(false)
const hasMore = ref(true)
const pullDistance = ref(0)
const isPullingUp = ref(false)
const wasAtBottom = ref(false)

let listHeight = 0
let startY = 0

function onScroll(e: any) {
  const scrollTop = e.detail.scrollTop
  const scrollHeight = e.detail.scrollHeight
  const distanceToBottom = scrollHeight - scrollTop - listHeight

  if (distanceToBottom <= 100) {
    wasAtBottom.value = true
    if (!isLoading.value && hasMore.value) {
      loadMore()
    }
  } else {
    wasAtBottom.value = false
  }
}

onMounted(() => {
  const sysInfo = uni.getSystemInfoSync()
  listHeight = sysInfo.windowHeight - 44 - 48 - 32 - 50
})

function onTouchStart(e: any) {
  startY = e.touches[0].clientY
}

function onTouchMove(e: any) {
  const currentY = e.touches[0].clientY
  const deltaY = currentY - startY

  if (wasAtBottom.value && deltaY < 0) {
    pullDistance.value = Math.abs(deltaY) * 0.8
    isPullingUp.value = true
  } else if (deltaY >= 0) {
    pullDistance.value = 0
    isPullingUp.value = false
  }
}

function onTouchEnd() {
  pullDistance.value = 0
  isPullingUp.value = false
}

function loadMore() {
  if (isLoading.value || !hasMore.value) return
  console.log('loadMore called', { hasMore: hasMore.value, catCount: cats.value.length })
  isLoading.value = true

  setTimeout(() => {
    const totalCats = cats.value.length
    if (totalCats >= 15) {
      hasMore.value = false
      isLoading.value = false
      return
    }

    // 每次加载5条新数据
    const newCats = [
      { id: totalCats + 1, description: '可爱的小橘猫', status: 'healthy', statusText: '健康', publisher: { name: '小王', initial: '王' }, location: '小区', likes: 10, follows: 55, followed: false, liked: false, color: '#FFCC80' },
      { id: totalCats + 2, description: '奶牛花纹，非常特别', status: 'healthy', statusText: '健康', publisher: { name: '小张', initial: '张' }, location: '校园', likes: 7, follows: 28, followed: false, liked: false, color: '#F5F5F5' },
      { id: totalCats + 3, description: '狸花猫，活泼好动', status: 'needsAttention', statusText: '需关注', publisher: { name: '小刘', initial: '刘' }, location: '公园', likes: 4, follows: 19, followed: false, liked: false, color: '#D7CCC8' },
      { id: totalCats + 4, description: '布偶猫，颜值很高', status: 'healthy', statusText: '健康', publisher: { name: '小陈', initial: '陈' }, location: '商场', likes: 14, follows: 67, followed: false, liked: false, color: '#E1BEE7' },
      { id: totalCats + 5, description: '玳瑁猫，很温顺', status: 'healthy', statusText: '健康', publisher: { name: '小赵', initial: '赵' }, location: '社区', likes: 9, follows: 41, followed: false, liked: false, color: '#BCAAA4' }
    ]
    cats.value.push(...newCats)
    isLoading.value = false
  }, 1000)
}

function viewCatDetail() {
  uni.navigateTo({ url: '/pages/cat-detail/index' })
}

function toggleFollow(cat: Cat) {
  cat.followed = !cat.followed
  cat.follows += cat.followed ? 1 : -1
}

function toggleLike(cat: Cat) {
  cat.liked = !cat.liked
  cat.likes += cat.liked ? 1 : -1
}
</script>

<template>
  <view class="discovery-page">
    <view class="nav-bar">
      <text class="nav-bar-title">附近发现</text>
      <view class="nav-btn publish-btn">+</view>
    </view>

    <view class="discovery-filter">
      <text
        v-for="(filter, index) in filters"
        :key="index"
        class="filter-chip"
        :class="{ active: activeFilter === index }"
        @click="activeFilter = index"
      >
        {{ filter }}
      </text>
    </view>

    <scroll-view
      class="cat-list"
      scroll-y
      @scroll="onScroll"
      @touchstart="onTouchStart"
      @touchmove="onTouchMove"
      @touchend="onTouchEnd"
    >
      <view class="cat-list-content" :style="{ transform: `translateY(${isPullingUp ? -pullDistance : 0}px)` }">
        <view
          v-for="cat in filteredCats"
          :key="cat.id"
          class="cat-card"
          @click="viewCatDetail"
        >
          <view class="cat-card-image" :style="{ background: cat.color }">
            <view class="cat-card-icon-placeholder">{{ cat.description.charAt(0) }}</view>
            <text class="cat-card-status" :class="'status-' + cat.status">{{ cat.statusText }}</text>
          </view>
          <view class="cat-card-content">
            <text class="cat-card-desc">{{ cat.description }}</text>
            <view class="cat-card-meta">
              <view class="cat-card-top">
                <view class="cat-card-publisher">
                  <view class="cat-card-publisher-avatar">{{ cat.publisher.initial }}</view>
                  <text class="cat-card-publisher-name">{{ cat.publisher.name }}</text>
                </view>
                <view class="cat-card-actions">
                  <view class="cat-card-action" :class="{ active: cat.liked }" @click.stop="toggleLike(cat)">
                    <image src="/static/ico/dianzan.png" class="icon-img" />
                    <text>{{ cat.likes }}</text>
                  </view>
                  <view class="cat-card-follow" :class="{ active: cat.followed }" @click.stop="toggleFollow(cat)">
                    <image src="/static/ico/xihuan.png" class="icon-img" />
                    <text>{{ cat.follows }}</text>
                  </view>
                </view>
              </view>
              <view class="cat-card-location">
                <image src="/static/ico/didian.png" class="icon-img-sm" />
                <text>{{ cat.location }}</text>
              </view>
              <view class="cat-card-add-wrap">
                <view class="cat-card-add">
                  <image src="/static/ico/xiangji.png" class="icon-img" />
                  <text>我也发现这只猫猫</text>
                </view>
              </view>
            </view>
          </view>
        </view>

        <view class="load-more">
          <text v-if="isLoading" class="load-more-text loading">加载中...</text>
          <text v-else-if="!hasMore" class="load-more-text no-more">已经到底啦</text>
          <text v-else class="load-more-text">上拉加载更多</text>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<style scoped>
.discovery-page {
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #FFF8F0;
}

.nav-bar {
  height: 44px;
  background: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  border-bottom: 1px solid #EEEEEE;
  position: relative;
  z-index: 10;
}

.nav-bar-title {
  font-size: 16px;
  font-weight: 600;
  color: #333333;
}

.nav-btn {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.publish-btn {
  color: #FF9B43;
  font-size: 20px;
}

.discovery-filter {
  display: flex;
  gap: 8px;
  padding: 12px 16px;
  background: #FFFFFF;
  overflow-x: auto;
  height: 48px;
  box-sizing: border-box;
  align-items: center;
  position: relative;
  z-index: 10;
}

.filter-chip {
  padding: 6px 12px;
  border-radius: 16px;
  font-size: 12px;
  background: #F0F0F0;
  color: #666666;
  white-space: nowrap;
  line-height: 1.2;
  height: auto;
  box-sizing: border-box;
}

.filter-chip.active {
  background: #FF9B43;
  color: #FFFFFF;
}

.cat-list {
  flex: 1;
  height: 100%;
  padding: 16px;
  background: #FFF8F0;
  box-sizing: border-box;
  overflow: hidden;
}

.cat-list-content {
  transition: transform 0.2s ease-out;
}

.cat-card {
  background: #FFFFFF;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  margin-bottom: 12px;
  overflow: visible;
  position: relative;
}

.cat-card-image {
  width: 100%;
  height: 180px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.cat-card-icon-placeholder {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: #F0F0F0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
}

.cat-card-status {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 4px 8px;
  border-radius: 8px;
  font-size: 10px;
  font-weight: 500;
}

.status-healthy { background: #E8F5E9; color: #4CAF50; }
.status-needsAttention { background: #FFF8E1; color: #FFC107; }
.status-injured { background: #FFEBEE; color: #F44336; }

.cat-card-content {
  padding: 12px;
  overflow: visible;
}

.cat-card-desc {
  font-size: 12px;
  color: #666666;
  margin-bottom: 8px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.cat-card-meta {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 12px;
  color: #999999;
}

.cat-card-top {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  gap: 16px;
}

.cat-card-publisher {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  border-radius: 12px;
}

.cat-card-publisher-avatar {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: linear-gradient(135deg, #FFB77A, #FF9B43);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 9px;
}

.cat-card-publisher-name {
  font-size: 11px;
  color: #666666;
}

.cat-card-actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.cat-card-action,
.cat-card-follow {
  padding: 4px 8px;
  border-radius: 12px;
}

.cat-card-action.active,
.cat-card-follow.active {
  color: #FF9B43;
}

.cat-card-location {
  display: flex;
  align-items: center;
  padding-left: 4px;
}

.cat-card-add-wrap {
  display: flex;
  justify-content: flex-start;
  margin-top: 4px;
}

.cat-card-add {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 12px;
  border-radius: 16px;
  background: #FF9B43;
  color: white;
  font-size: 12px;
}

.load-more {
  padding: 16px;
  text-align: center;
}

.load-more-text {
  font-size: 12px;
  color: #999999;
}

.load-more-text.loading {
  color: #FF9B43;
}

.load-more-text.loading::after {
  content: '';
  display: inline-block;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #FF9B43;
  margin-left: 6px;
  vertical-align: middle;
  animation: loading-dot 1.4s infinite;
}

@keyframes loading-dot {
  0%, 80%, 100% { opacity: 0.3; transform: scale(0.8); }
  40% { opacity: 1; transform: scale(1.2); }
}

.load-more-text.no-more {
  color: #999999;
}

.icon-img {
  width: 14px;
  height: 14px;
  vertical-align: middle;
  margin-right: 2px;
}

.icon-img-sm {
  width: 12px;
  height: 12px;
  vertical-align: middle;
  margin-right: 2px;
}
</style>