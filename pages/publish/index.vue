<script setup lang="ts">
import { ref } from 'vue'
import { t } from '@/i18n'

const emit = defineEmits(['back', 'publish-success'])

const catLocationName = ref('点击选择地点（从地图选择）')
const catDesc = ref('')
const catStatus = ref('healthy' as const)
const images = ref<string[]>([])
const showEmojiPicker = ref(false)

// 追加记录模式
const isAddRecordMode = ref(false)
const targetCatId = ref<number | null>(null)

const statusOptions = [
  { value: 'healthy', label: '健康', icon: '/png/mao.png', color: '#4CAF50' },
  { value: 'needsAttention', label: '需关注', icon: '/png/unhappy.png', color: '#FF9800' },
  { value: 'injured', label: '受伤', icon: '/png/cry.png', color: '#F44336' }
]

const emojis = ['😸', '😺', '😻', '😹', '😼', '🙀', '😿', '😾', '💕', '✨', '👀', '🎉']

const isPublishing = ref(false)

const pageTitle = computed(() => isAddRecordMode.value ? '我也发现这只猫' : '发现新猫猫')
const submitText = computed(() => isAddRecordMode.value ? '确认' : '发布')
const descPlaceholder = computed(() => isAddRecordMode.value
  ? '描述一下你也发现这只猫猫的特征、性格、现在的状态、发现的经过...'
  : '描述一下这只猫猫的特征、性格、发现的经过...'
)

onMounted(() => {
  // 微信小程序通过 onLoad 获取参数
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const options = currentPage?.options || {}
  if (options.action === 'add-record' && options.catId) {
    isAddRecordMode.value = true
    targetCatId.value = parseInt(options.catId)
  }
})

function goBack() {
  emit('back')
}

function addImage() {
  const placeholderImage = '/static/cat-placeholder.png'
  if (images.value.length < 6) {
    images.value.push(placeholderImage)
  }
}

function removeImage(index: number) {
  images.value.splice(index, 1)
}

function setStatus(status: string) {
  catStatus.value = status as typeof catStatus.value
}

function selectLocation() {
  // TODO: 打开地图选择位置
  alert('选择地点')
}

function insertEmoji(emoji: string) {
  catDesc.value += emoji
  showEmojiPicker.value = false
}

function publishCat() {
  if (!catDesc.value.trim()) {
    return
  }

  isPublishing.value = true
  setTimeout(() => {
    isPublishing.value = false
    emit('publish-success')
    catDesc.value = ''
    catStatus.value = 'healthy'
    images.value = []
    // 追加模式下返回到详情页
    if (isAddRecordMode.value && targetCatId.value) {
      emit('back')
    } else {
      emit('back')
    }
  }, 1500)
}

function getStatusLabel(status: string): string {
  const option = statusOptions.find(s => s.value === status)
  return option?.label || '健康'
}
</script>

<template>
  <div class="publish-page">
    <div class="nav-bar">
      <div class="nav-btn back-btn" @click="goBack">←</div>
      <span class="nav-bar-title">{{ pageTitle }}</span>
      <div class="nav-btn"></div>
    </div>

    <div class="publish-content">
      <div class="publish-form">
        <div class="form-section">
          <label class="form-label">照片/视频 ({{ images.length }}/6)</label>
          <div class="image-upload-area">
            <div class="image-list">
              <div v-for="(img, index) in images" :key="index" class="image-item">
                <div class="image-placeholder">{{ index + 1 }}</div>
                <button class="remove-image-btn" @click="removeImage(index)">×</button>
              </div>
              <div v-if="images.length < 6" class="add-image-btn" @click="addImage">
                <span class="add-icon"><img src="/static/ico/xiangji.png" class="icon-img" alt=""></span>
                <span class="add-text">添加照片</span>
              </div>
            </div>
          </div>
          <span class="form-hint">最多6张照片</span>
        </div>

        <div class="form-section">
          <label class="form-label">位置</label>
          <div class="location-select" @click="selectLocation">
            <span class="location-select-icon"><img src="/static/ico/didian.png" class="location-icon-img" alt=""></span>
            <span class="location-select-text">{{ catLocationName }}</span>
            <span class="location-select-arrow">></span>
          </div>
        </div>

        <div class="form-section">
          <label class="form-label">状态</label>
          <div class="status-options">
            <div
              v-for="status in statusOptions"
              :key="status.value"
              class="status-option"
              :class="{ active: catStatus === status.value }"
              :style="catStatus === status.value ? { background: status.color } : {}"
              @click="setStatus(status.value)"
            >
              <img :src="status.icon" class="status-icon" :alt="status.label">
              <span>{{ status.label }}</span>
            </div>
          </div>
        </div>

        <div class="form-section">
          <label class="form-label">描述</label>
          <div class="textarea-container">
            <textarea
              class="form-textarea"
              v-model="catDesc"
              :placeholder="descPlaceholder"
            ></textarea>
            <span class="emoji-btn" @click="showEmojiPicker = !showEmojiPicker">😀</span>
            <div class="emoji-picker" v-if="showEmojiPicker">
              <span
                v-for="emoji in emojis"
                :key="emoji"
                class="emoji-item"
                @click="insertEmoji(emoji)"
              >{{ emoji }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="publish-footer">
      <button
        class="publish-btn"
        :class="{ disabled: !catDesc.trim() || isPublishing }"
        :disabled="!catDesc.trim() || isPublishing"
        @click="publishCat"
      >
        {{ isPublishing ? '处理中...' : submitText }}
      </button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.publish-page {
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
}

.publish-content {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

.publish-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
}

.form-input {
  height: 44px;
  padding: 0 16px;
  border: 1px solid var(--border);
  border-radius: 12px;
  font-size: 14px;
  outline: none;
  background: var(--card);
}

.form-input:focus {
  border-color: var(--primary);
}

.form-textarea {
  width: 100%;
  min-height: 100px;
  padding: 12px;
  padding-bottom: 40px;
  border: 1px solid var(--border);
  border-radius: 12px;
  font-size: 14px;
  outline: none;
  background: var(--card);
  resize: none;
  font-family: inherit;
}

.form-textarea:focus {
  border-color: var(--primary);
}

.status-options {
  display: flex;
  gap: 8px;
}

.status-option {
  flex: 1;
  padding: 12px;
  border-radius: 8px;
  text-align: center;
  font-size: 12px;
  cursor: pointer;
  border: 2px solid var(--border);
  background: var(--card);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.status-option.active {
  border-color: transparent;
  color: white;
}

.status-icon {
  width: 32px;
  height: 32px;
}

.image-upload-area {
  background: var(--card);
  border-radius: 12px;
  padding: 12px;
}

.image-list {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.image-item {
  position: relative;
  aspect-ratio: 1;
  border-radius: 8px;
  overflow: hidden;
}

.image-placeholder {
  width: 100%;
  height: 100%;
  background: var(--divider);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: var(--text-caption);
}

.remove-image-btn {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 20px;
  height: 20px;
  background: rgba(0, 0, 0, 0.5);
  color: white;
  border: none;
  border-radius: 50%;
  font-size: 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.add-image-btn {
  aspect-ratio: 1;
  border: 2px dashed var(--border);
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  gap: 4px;
}

.add-icon {
  font-size: 24px;
  color: var(--text-caption);
}

.add-text {
  font-size: 11px;
  color: var(--text-caption);
}

.add-image-btn:active {
  background: var(--divider);
}

.publish-footer {
  padding: 16px;
  background: var(--card);
  border-top: 1px solid var(--border);
}

.publish-btn {
  width: 100%;
  height: 48px;
  background: var(--primary);
  color: white;
  border: none;
  border-radius: 24px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
}

.publish-btn:active {
  background: var(--primary-dark);
}

.publish-btn.disabled {
  background: var(--divider);
  color: var(--text-caption);
  cursor: not-allowed;
}

.form-hint {
  font-size: 12px;
  color: var(--text-caption);
  margin-top: 4px;
}

.location-select {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 12px;
  cursor: pointer;
}

.location-select-icon {
  font-size: 20px;
}

.location-select-text {
  flex: 1;
  color: var(--text-secondary);
  font-size: 14px;
}

.location-select-arrow {
  color: var(--text-caption);
}

.location-icon-img {
  width: 20px;
  height: 20px;
}

.textarea-container {
  position: relative;
}

.emoji-btn {
  position: absolute;
  bottom: 12px;
  left: 12px;
  font-size: 20px;
  cursor: pointer;
  z-index: 1;
}

.emoji-picker {
  position: absolute;
  bottom: 44px;
  left: 0;
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 8px;
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  z-index: 10;
}

.emoji-item {
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  cursor: pointer;
  border-radius: 4px;
}

.emoji-item:hover {
  background: var(--divider);
}

.icon-img {
  width: 24px;
  height: 24px;
}
</style>