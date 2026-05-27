<script setup lang="ts">
import { ref, computed } from 'vue'
import { t } from '@/i18n'

const emit = defineEmits(['back', 'to-user-profile', 'chat', 'go-to-publish-add'])


interface MediaItem {
  type: 'image' | 'video'
  url: string
}

interface CatInfo {
  id: number
  catId: number
  publisherId: number
  publisherName: string
  publisherInitial: string
  content: string
  photos: MediaItem[]
  status: 'healthy' | 'needsAttention' | 'injured'
  statusText: string
  createdAt: string
  likeCount: number
  followCount: number
  commentCount: number
  liked: boolean
  followed: boolean
  location: string
  color: string
}

const cat = ref({
  id: 1,
  geohash: 'ws0ecd',
  creatorId: 1
})

const catInfos = ref<CatInfo[]>([
  {
    id: 1,
    catId: 1,
    publisherId: 1,
    publisherName: '阿花',
    publisherInitial: '阿',
    content: '很亲人，看起来很健康，胃口很好，经常在楼下溜达。发现它大概有三个月了，每天早上都会在3号楼下的草坪上晒太阳。',
    photos: [
      { type: 'image', url: '/static/cat1.png' },
      { type: 'image', url: '/static/cat2.png' },
      { type: 'video', url: '/static/cat1.mp4' }
    ],
    status: 'healthy',
    statusText: '健康',
    createdAt: '2小时前',
    likeCount: 12,
    followCount: 128,
    commentCount: 5,
    liked: false,
    followed: false,
    location: '滨海首府',
    color: '#FFE0B2'
  },
  {
    id: 2,
    catId: 1,
    publisherId: 2,
    publisherName: '志愿者小志',
    publisherInitial: '志',
    content: '今天路过又看到它了，精神还不错，毛色很亮',
    photos: [
      { type: 'image', url: '/static/cat2.png' },
      { type: 'image', url: '/static/cat3.png' }
    ],
    status: 'healthy',
    statusText: '健康',
    createdAt: '昨天',
    likeCount: 5,
    followCount: 34,
    commentCount: 2,
    liked: false,
    followed: false,
    location: '滨海首府',
    color: '#E0E0E0'
  },
  {
    id: 3,
    catId: 1,
    publisherId: 3,
    publisherName: '邻居老王',
    publisherInitial: '王',
    content: '好像比之前瘦了一点，最近吃得少了',
    photos: [
      { type: 'image', url: '/static/cat4.png' }
    ],
    status: 'needsAttention',
    statusText: '需关注',
    createdAt: '3天前',
    likeCount: 3,
    followCount: 15,
    commentCount: 1,
    liked: false,
    followed: false,
    location: '滨海花园',
    color: '#FFCDD2'
  }
])

const currentIndex = ref(0)
const currentImageIndex = ref(0)
const showCommentInput = ref(false)
const showCommentEmoji = ref(false)
const commentText = ref('')
const replyingTo = ref<{ name: string; id: number } | null>(null)
const isLoadingComments = ref(false)
const hasMoreComments = ref(true)

// Fullscreen media viewer
const showFullscreen = ref(false)
const fullscreenMedia = ref<MediaItem | null>(null)
const videoRef = ref<HTMLVideoElement | null>(null)

const commentEmojis = ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '😘', '😋', '😜', '😝', '🤪', '😎', '🤩', '🥳']

const comments = ref([
  {
    id: 1,
    user: { name: '志愿者小志', initial: '志' },
    content: '这只猫猫看起来很健康，毛色也很漂亮！',
    time: '2小时前',
    likes: 3
  },
  {
    id: 2,
    user: { name: '邻居老王', initial: '王' },
    content: '经常看到它，很温顺的一只猫',
    time: '5小时前',
    likes: 1
  },
  {
    id: 3,
    user: { name: '爱猫人士', initial: '爱' },
    content: '看起来很可爱，希望它一直健康',
    time: '昨天',
    likes: 5
  },
  {
    id: 4,
    user: { name: '喂猫侠', initial: '喂' },
    content: '我每天都会路过那里，会关注它的',
    time: '2天前',
    likes: 2
  },
  {
    id: 5,
    user: { name: '小区居民', initial: '小' },
    content: 'good',
    time: '3天前',
    likes: 0
  }
])

const currentCatInfo = computed(() => catInfos.value[currentIndex.value])

function loadMoreComments() {
  if (isLoadingComments.value || !hasMoreComments.value) return
  isLoadingComments.value = true
  setTimeout(() => {
    const newComments = [
      { id: Date.now() + 1, user: { name: '用户A', initial: 'A' }, content: '这只猫猫好可爱啊！', time: '刚刚', likes: 0 },
      { id: Date.now() + 2, user: { name: '用户B', initial: 'B' }, content: '下次我也去看看', time: '刚刚', likes: 0 },
      { id: Date.now() + 3, user: { name: '用户C', initial: 'C' }, content: '谢谢分享', time: '刚刚', likes: 0 }
    ]
    comments.value.push(...newComments)
    if (comments.value.length >= 15) {
      hasMoreComments.value = false
    }
    isLoadingComments.value = false
  }, 1000)
}

function onScrollComment(e: Event) {
  const target = e.target as HTMLElement
  const scrollTop = target.scrollTop
  const scrollHeight = target.scrollHeight
  const clientHeight = target.clientHeight
  const distanceToBottom = scrollHeight - scrollTop - clientHeight

  if (distanceToBottom <= 100 && !isLoadingComments.value && hasMoreComments.value) {
    loadMoreComments()
  }
}

function goBack() {
  emit('back')
}

function toggleFollow() {
  const info = catInfos.value[currentIndex.value]
  info.followed = !info.followed
  info.followCount += info.followed ? 1 : -1
}

function toggleLike() {
  const info = catInfos.value[currentIndex.value]
  info.liked = !info.liked
  info.likeCount += info.liked ? 1 : -1
}

function toggleComment() {
  showCommentInput.value = !showCommentInput.value
}

function addCatInfo() {
  emit('go-to-publish-add', cat.value.id)
}

function viewUserProfile(userId: number) {
  emit('to-user-profile')
}

function addPhoto() {
  alert('添加照片')
}

function openFullscreen(media: MediaItem) {
  fullscreenMedia.value = media
  showFullscreen.value = true
}

function closeFullscreen() {
  showFullscreen.value = false
  fullscreenMedia.value = null
  if (videoRef.value) {
    videoRef.value.pause()
  }
}

function toggleCommentEmoji() {
  showCommentEmoji.value = !showCommentEmoji.value
}

function insertCommentEmoji(emoji: string) {
  commentText.value += emoji
  showCommentEmoji.value = false
}

function replyComment(comment: { user: { name: string }; id: number }) {
  replyingTo.value = { name: comment.user.name, id: comment.id }
  commentText.value = ''
  showCommentEmoji.value = false
}

function cancelReply() {
  replyingTo.value = null
  commentText.value = ''
  showCommentEmoji.value = false
  showCommentInput.value = false
}

function handleListClick(e: Event) {
  const target = e.target as HTMLElement
  if (!target.closest('.comment-input-area') && !target.closest('.action-item')) {
    showCommentInput.value = false
    showCommentEmoji.value = false
  }
  if (!target.closest('.reply-input-area') && !target.closest('.comment-reply')) {
    cancelReply()
  }
}

function sendComment() {
  if (commentText.value.trim()) {
    const content = replyingTo.value
      ? `回复 @${replyingTo.value.name}：${commentText.value.trim()}`
      : commentText.value.trim()
    comments.value.unshift({
      id: Date.now(),
      user: { name: '我', initial: '我' },
      content: content,
      time: '刚刚',
      likes: 0
    })
    commentText.value = ''
    replyingTo.value = null
    showCommentInput.value = false
    showCommentEmoji.value = false
    catInfos.value[currentIndex.value].commentCount++
  }
}

function onPrevImage() {
  if (currentImageIndex.value > 0) {
    currentImageIndex.value--
  }
}

function onNextImage() {
  if (currentImageIndex.value < currentCatInfo.value.photos.length - 1) {
    currentImageIndex.value++
  }
}

// Touch swipe for timeline navigation
const startX = ref(0)
const startY = ref(0)

function onTouchStart(e: TouchEvent) {
  startX.value = e.touches[0].clientX
  startY.value = e.touches[0].clientY
}

function onTouchMove(e: TouchEvent) {
  // Prevent default to avoid scroll interference
}

function onTouchEnd(e: TouchEvent) {
  const deltaX = e.changedTouches[0].clientX - startX.value
  const deltaY = e.changedTouches[0].clientY - startY.value

  // Only handle horizontal swipe with sufficient distance
  if (Math.abs(deltaX) > 50 && Math.abs(deltaX) > Math.abs(deltaY) * 3) {
    if (deltaX < 0) {
      // Left swipe -> next
      if (currentIndex.value < catInfos.value.length - 1) {
        currentIndex.value++
        currentImageIndex.value = 0
      }
    } else {
      // Right swipe -> previous
      if (currentIndex.value > 0) {
        currentIndex.value--
        currentImageIndex.value = 0
      }
    }
  }
}
</script>

<template>
  <div class="cat-detail-page">
    <div class="nav-bar">
      <div class="nav-btn back-btn" @click="goBack">←</div>
      <span class="nav-bar-title">{{ currentIndex + 1 }}/{{ catInfos.length }}</span>
      <div class="nav-btn add-record-nav-btn" @click="addCatInfo">
        <img src="/static/ico/xiangji.png" class="add-record-nav-icon" alt="">我也发现这只猫猫
      </div>
    </div>

    <div class="cat-detail-content">
      <div class="cat-gallery" @touchstart="onTouchStart" @touchmove="onTouchMove" @touchend="onTouchEnd">
        <div class="cat-gallery-main" :style="{ background: `linear-gradient(135deg, ${currentCatInfo.color} 0%, ${currentCatInfo.color}dd 100%)` }" @click="openFullscreen(currentCatInfo.photos[currentImageIndex])">
          <div class="cat-gallery-placeholder">{{ currentCatInfo.content.charAt(0) }}</div>
          <div class="cat-gallery-indicator">
            {{ currentImageIndex + 1 }} / {{ currentCatInfo.photos.length }}
          </div>
          <div class="cat-gallery-nav prev" v-if="currentImageIndex > 0" @click.stop="onPrevImage">‹</div>
          <div class="cat-gallery-nav next" v-if="currentImageIndex < currentCatInfo.photos.length - 1" @click.stop="onNextImage">›</div>
          <div class="cat-gallery-play" v-if="currentCatInfo.photos[currentImageIndex]?.type === 'video'">▶</div>
        </div>
        <div class="cat-gallery-thumbs" v-if="currentCatInfo.photos.length > 1">
          <div
            v-for="(photo, index) in currentCatInfo.photos"
            :key="index"
            class="cat-gallery-thumb"
            :class="{ active: currentImageIndex === index }"
            @click.stop="currentImageIndex = index"
          >
            <div class="thumb-placeholder" :style="{ background: currentCatInfo.color }">
              {{ photo.type === 'video' ? '▶' : index + 1 }}
            </div>
          </div>
        </div>
      </div>

      <div class="cat-info-card">
        <div class="cat-info-header">
          <span class="cat-info-status" :class="`status-${currentCatInfo.status}`">{{ currentCatInfo.statusText }}</span>
        </div>
        <div class="cat-info-desc">{{ currentCatInfo.content }}</div>
        <div class="cat-info-location"><img src="/static/ico/didian.png" class="location-icon-img" alt="">{{ currentCatInfo.location }}</div>
      </div>

      <div class="publisher-card" @click="viewUserProfile(currentCatInfo.publisherId)">
        <div class="publisher-avatar">{{ currentCatInfo.publisherInitial }}</div>
        <div class="publisher-info">
          <span class="publisher-name">{{ currentCatInfo.publisherName }}</span>
          <span class="publisher-label">发布者 · {{ currentCatInfo.createdAt }}</span>
        </div>
      </div>

      <div class="action-bar">
        <div class="action-item" :class="{ active: currentCatInfo.liked }" @click="toggleLike">
          <span class="action-icon"><img src="/static/ico/dianzan.png" class="action-icon-img" alt=""></span>
          <span class="action-text">点赞 {{ currentCatInfo.likeCount }}</span>
        </div>
        <div class="action-item" :class="{ active: currentCatInfo.followed }" @click="toggleFollow">
          <span class="action-icon"><img :src="currentCatInfo.followed ? '/static/ico/xihuan.png' : '/static/ico/xihuan.png'" class="action-icon-img" alt=""></span>
          <span class="action-text">关注 {{ currentCatInfo.followCount }}</span>
        </div>
        <div class="action-item" @click.stop="toggleComment">
          <span class="action-icon"><img src="/static/ico/xiaoxi.png" class="action-icon-img" alt=""></span>
          <span class="action-text">评论 {{ currentCatInfo.commentCount }}</span>
        </div>
      </div>

      <div class="comment-section" @click="handleListClick">
        <div class="comment-section-title">评论 ({{ comments.length }})</div>

        <div class="comment-input-area" v-if="showCommentInput && !replyingTo">
          <div class="comment-input-row">
            <img src="/static/ico/tongzhi.png" class="input-icon" alt="" @click.stop="toggleCommentEmoji">
            <input
              class="comment-input"
              v-model="commentText"
              placeholder="写下你的评论..."
              @keyup.enter="sendComment"
            />
            <img src="/static/ico/xiangji.png" class="input-icon" alt="" @click.stop="addPhoto">
          </div>
          <div class="emoji-row" v-if="showCommentEmoji">
            <span
              v-for="emoji in commentEmojis"
              :key="emoji"
              class="emoji-item"
              @click="insertCommentEmoji(emoji)"
            >{{ emoji }}</span>
          </div>
          <div class="comment-input-actions">
            <button class="cancel-btn" @click="showCommentInput = false">取消</button>
            <button class="comment-send-btn" @click="sendComment">发送</button>
          </div>
        </div>

        <div class="comment-list" @scroll="onScrollComment">
          <div class="comment-list-inner">
            <div class="comment-item" v-for="comment in comments" :key="comment.id">
              <div class="comment-avatar" @click="viewUserProfile(1)">{{ comment.user.initial }}</div>
              <div class="comment-content">
                <div class="comment-header">
                  <span class="comment-user-name">{{ comment.user.name }}</span>
                  <span class="comment-time">{{ comment.time }}</span>
                </div>
                <div class="comment-text">{{ comment.content }}</div>
                <div class="comment-actions">
                  <span class="comment-reply" @click="replyComment(comment)">回复</span>
                  <span class="comment-like">{{ comment.likes }} 赞</span>
                </div>

                <div class="reply-input-area" v-if="replyingTo?.id === comment.id">
                  <div class="reply-input-row">
                    <input
                      class="reply-input"
                      v-model="commentText"
                      :placeholder="`回复 @${comment.user.name}...`"
                      @keyup.enter="sendComment"
                    />
                    <img src="/static/ico/tongzhi.png" class="input-icon" alt="" @click.stop="toggleCommentEmoji">
                    <img src="/static/ico/xiangji.png" class="input-icon" alt="" @click.stop="addPhoto">
                  </div>
                  <div class="emoji-row" v-if="showCommentEmoji">
                    <span
                      v-for="emoji in commentEmojis"
                      :key="emoji"
                      class="emoji-item"
                      @click="insertCommentEmoji(emoji)"
                    >{{ emoji }}</span>
                  </div>
                  <div class="reply-actions">
                    <button class="cancel-reply-btn" @click="cancelReply">取消</button>
                    <button class="send-reply-btn" @click="sendComment">发送</button>
                  </div>
                </div>
              </div>
            </div>

            <div class="load-more">
              <span v-if="isLoadingComments" class="load-more-text loading">加载中...</span>
              <span v-else-if="!hasMoreComments" class="load-more-text no-more">已经到底啦</span>
              <span v-else class="load-more-text">上拉加载更多</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Fullscreen Media Viewer -->
    <div class="fullscreen-viewer" v-if="showFullscreen" @click="closeFullscreen">
      <div class="fullscreen-close">×</div>
      <div class="fullscreen-content" @click.stop>
        <img v-if="fullscreenMedia?.type === 'image'" :src="fullscreenMedia.url" class="fullscreen-image" alt="">
        <video v-else ref="videoRef" :src="fullscreenMedia?.url" class="fullscreen-video" controls autoplay></video>
      </div>
      <div class="fullscreen-nav">
        <div class="fullscreen-prev" @click.stop="onPrevImage">‹</div>
        <div class="fullscreen-next" @click.stop="onNextImage">›</div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.cat-detail-page {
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

.back-btn {
  cursor: pointer;
  width: 60px;
}

.nav-bar-title {
  font-size: 16px;
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
}

.add-record-nav-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 12px;
  background: var(--primary);
  color: white;
  border-radius: 16px;
  font-size: 12px;
  cursor: pointer;
}

.add-record-nav-icon {
  width: 14px;
  height: 14px;
}

.cat-detail-content {
  flex: 1;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}

.cat-detail-content-inner {
  will-change: transform;
}

.cat-gallery {
  background: var(--card);
}

.cat-gallery-main {
  width: 100%;
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.cat-gallery-placeholder {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48px;
}

.cat-gallery-indicator {
  position: absolute;
  bottom: 12px;
  right: 12px;
  padding: 4px 8px;
  background: rgba(0, 0, 0, 0.5);
  color: white;
  font-size: 12px;
  border-radius: 8px;
}

.cat-gallery-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 36px;
  height: 36px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  cursor: pointer;
}

.cat-gallery-nav.prev {
  left: 12px;
}

.cat-gallery-nav.next {
  right: 12px;
}

.cat-gallery-play {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 60px;
  height: 60px;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: white;
  cursor: pointer;
}

.cat-gallery-thumbs {
  display: flex;
  gap: 8px;
  padding: 12px 16px;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.cat-gallery-thumb {
  width: 48px;
  height: 48px;
  flex-shrink: 0;
  border-radius: 8px;
  overflow: hidden;
  border: 2px solid transparent;
  cursor: pointer;
}

.cat-gallery-thumb.active {
  border-color: var(--primary);
}

.thumb-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  color: white;
}

.cat-info-card {
  background: var(--card);
  padding: 16px;
  margin-bottom: 8px;
}

.cat-info-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.cat-info-status {
  padding: 2px 8px;
  border-radius: 8px;
  font-size: 11px;
  font-weight: 500;
}

.status-healthy {
  background: #E8F5E9;
  color: var(--healthy);
}

.status-needsAttention {
  background: #FFF8E1;
  color: var(--needs-attention);
}

.status-injured {
  background: #FFEBEE;
  color: var(--injured);
}

.cat-info-desc {
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.6;
  margin-bottom: 8px;
}

.cat-info-location {
  font-size: 12px;
  color: var(--text-caption);
  display: flex;
  align-items: center;
  gap: 4px;
}

.location-icon-img {
  width: 12px;
  height: 12px;
}

.publisher-card {
  background: var(--card);
  padding: 12px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  margin-bottom: 8px;
}

.publisher-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--primary-light), var(--primary));
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 16px;
}

.publisher-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.publisher-name {
  font-size: 14px;
  font-weight: 500;
}

.publisher-label {
  font-size: 11px;
  color: var(--text-caption);
}

.action-bar {
  background: var(--card);
  padding: 12px 16px;
  display: flex;
  justify-content: space-around;
  margin-bottom: 8px;
}

.action-item {
  display: flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
}

.action-item.active {
  color: var(--primary);
}

.action-icon {
  font-size: 18px;
  display: flex;
  align-items: center;
}

.action-icon-img {
  width: 18px;
  height: 18px;
}

.action-text {
  font-size: 12px;
}

.comment-section {
  background: var(--card);
  padding: 16px;
}

.comment-section-title {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 12px;
}

.comment-input-area {
  margin-bottom: 16px;
}

.comment-input-row {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 8px;
}

.input-icon {
  width: 24px;
  height: 24px;
  cursor: pointer;
}

.comment-input {
  flex: 1;
  height: 36px;
  padding: 0 12px;
  border: 1px solid var(--border);
  border-radius: 18px;
  font-size: 14px;
  outline: none;
}

.comment-input:focus {
  border-color: var(--primary);
}

.comment-input-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.cancel-btn,
.comment-send-btn {
  padding: 8px 16px;
  border-radius: 18px;
  font-size: 14px;
  cursor: pointer;
  border: none;
}

.cancel-btn {
  background: var(--divider);
  color: var(--text-secondary);
}

.comment-send-btn {
  background: var(--primary);
  color: white;
}

.emoji-row {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  padding: 8px;
  background: var(--divider);
  border-radius: 8px;
  margin-bottom: 8px;
}

.emoji-item {
  font-size: 20px;
  cursor: pointer;
  padding: 4px;
}

.emoji-item:hover {
  background: var(--card);
  border-radius: 4px;
}

.reply-input-area {
  margin-top: 8px;
  padding: 8px;
  background: var(--divider);
  border-radius: 8px;
}

.reply-input-row {
  display: flex;
  gap: 8px;
  align-items: center;
}

.reply-input {
  flex: 1;
  height: 32px;
  padding: 0 12px;
  border: 1px solid var(--border);
  border-radius: 16px;
  font-size: 13px;
  outline: none;
}

.reply-input:focus {
  border-color: var(--primary);
}

.reply-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 8px;
}

.cancel-reply-btn,
.send-reply-btn {
  padding: 6px 16px;
  border-radius: 16px;
  font-size: 13px;
  cursor: pointer;
  border: none;
}

.cancel-reply-btn {
  background: var(--card);
  color: var(--text-secondary);
}

.send-reply-btn {
  background: var(--primary);
  color: white;
}

.comment-send-btn {
  padding: 0 16px;
  height: 36px;
  background: var(--primary);
  color: white;
  border: none;
  border-radius: 18px;
  font-size: 14px;
  cursor: pointer;
}

.comment-list {
  max-height: 400px;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: auto;
}

.comment-list-inner {
  display: flex;
  flex-direction: column;
  gap: 16px;
  will-change: transform;
}

.comment-item {
  display: flex;
  gap: 10px;
}

.comment-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--primary-light), var(--primary));
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 12px;
  cursor: pointer;
  flex-shrink: 0;
}

.comment-content {
  flex: 1;
}

.comment-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 2px;
}

.comment-user-name {
  font-size: 13px;
  font-weight: 500;
}

.comment-time {
  font-size: 11px;
  color: var(--text-caption);
}

.comment-text {
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.5;
  margin-bottom: 4px;
}

.comment-actions {
  display: flex;
  gap: 12px;
}

.comment-like {
  font-size: 11px;
  color: var(--text-caption);
  cursor: pointer;
}

.comment-reply {
  font-size: 11px;
  color: var(--text-caption);
  cursor: pointer;
}

.replying-to {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--text-secondary);
  padding: 4px 8px;
  background: var(--divider);
  border-radius: 4px;
  margin-bottom: 8px;
}

.cancel-reply {
  cursor: pointer;
  font-size: 14px;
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

// Fullscreen Media Viewer
.fullscreen-viewer {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.95);
  z-index: 1000;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.fullscreen-close {
  position: absolute;
  top: 20px;
  right: 20px;
  width: 40px;
  height: 40px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: white;
  cursor: pointer;
}

.fullscreen-content {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.fullscreen-image {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.fullscreen-video {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.fullscreen-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
  padding: 0 16px;
  pointer-events: none;
}

.fullscreen-prev,
.fullscreen-next {
  width: 44px;
  height: 44px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: white;
  cursor: pointer;
  pointer-events: auto;
}
</style>
