<script setup lang="ts">
import { ref, nextTick } from 'vue'

const emit = defineEmits(['back'])

const otherUser = ref({
  name: '阿花',
  initial: '阿'
})

const messages = ref([
  {
    id: 1,
    type: 'other' as const,
    content: '你好呀！',
    time: '10:30'
  },
  {
    id: 2,
    type: 'other' as const,
    content: '那只橘猫最近怎么样了？',
    time: '10:31'
  },
  {
    id: 3,
    type: 'mine' as const,
    content: '挺好的，每天都能看到它',
    time: '10:32'
  },
  {
    id: 4,
    type: 'mine' as const,
    content: '很健康，毛色也很漂亮',
    time: '10:33'
  }
])

const inputText = ref('')
const messageListRef = ref<HTMLElement | null>(null)
const showEmojiPicker = ref(false)
const showMediaMenu = ref(false)

const emojis = ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '😘', '😋', '😜', '😝', '🤪', '😎', '🤩', '🥳', '😺', '😸', '😹', '😻', '😼', '😽', '🙀', '😿', '😾', '👍', '👎', '👏', '🙌']

function goBack() {
  emit('back')
}

function scrollToBottom() {
  nextTick(() => {
    if (messageListRef.value) {
      messageListRef.value.scrollTop = messageListRef.value.scrollHeight
    }
  })
}

function sendMessage() {
  if (inputText.value.trim()) {
    messages.value.push({
      id: Date.now(),
      type: 'mine' as const,
      content: inputText.value.trim(),
      time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
    })
    inputText.value = ''
    scrollToBottom()
  }
}

function onKeyUp(e: KeyboardEvent) {
  if (e.key === 'Enter') {
    sendMessage()
  }
}

function toggleEmojiPicker() {
  showEmojiPicker.value = !showEmojiPicker.value
  showMediaMenu.value = false
}

function toggleMediaMenu() {
  showMediaMenu.value = !showMediaMenu.value
  showEmojiPicker.value = false
}

function selectEmoji(emoji: string) {
  inputText.value += emoji
  showEmojiPicker.value = false
}

function sendImage() {
  uni.chooseImage({
    count: 1,
    success: (res) => {
      messages.value.push({
        id: Date.now(),
        type: 'mine' as const,
        content: `[图片]`,
        time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
      })
      scrollToBottom()
    }
  })
  showMediaMenu.value = false
}

function sendVideo() {
  uni.chooseVideo({
    success: (res) => {
      messages.value.push({
        id: Date.now(),
        type: 'mine' as const,
        content: `[视频]`,
        time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
      })
      scrollToBottom()
    }
  })
  showMediaMenu.value = false
}

function closePopovers() {
  showEmojiPicker.value = false
  showMediaMenu.value = false
}

scrollToBottom()
</script>

<template>
  <div class="chat-detail-page">
    <div class="nav-bar">
      <div class="nav-btn back-btn" @click="goBack">←</div>
      <span class="nav-bar-title">{{ otherUser.name }}</span>
      <div class="nav-btn"></div>
    </div>

    <div class="chat-messages" ref="messageListRef">
      <div
        v-for="msg in messages"
        :key="msg.id"
        class="message-item"
        :class="msg.type"
      >
        <div class="message-avatar" v-if="msg.type === 'other'">
          {{ otherUser.initial }}
        </div>
        <div class="message-bubble">
          <div class="message-content">{{ msg.content }}</div>
          <div class="message-time">{{ msg.time }}</div>
        </div>
      </div>
    </div>

    <div class="chat-input-area">
      <button class="tool-btn" @click="toggleEmojiPicker">😀</button>
      <button class="tool-btn" @click="toggleMediaMenu">📎</button>
      <input
        class="chat-input"
        v-model="inputText"
        placeholder="输入消息..."
        @keyup="onKeyUp"
        @focus="closePopovers"
      />
      <button class="chat-send-btn" @click="sendMessage">发送</button>
    </div>

    <div class="emoji-picker" v-if="showEmojiPicker">
      <div class="emoji-grid">
        <span v-for="emoji in emojis" :key="emoji" class="emoji-item" @click="selectEmoji(emoji)">{{ emoji }}</span>
      </div>
    </div>

    <div class="media-menu" v-if="showMediaMenu">
      <button class="media-btn" @click="sendImage"><img src="/static/ico/xiangji.png" class="media-icon" alt=""> 图片</button>
      <button class="media-btn" @click="sendVideo"><img src="/static/ico/xiangji.png" class="media-icon" alt=""> 视频</button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.chat-detail-page {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--background);
  position: relative;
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

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.message-item {
  display: flex;
  gap: 8px;
  max-width: 80%;
}

.message-item.mine {
  align-self: flex-end;
  flex-direction: row-reverse;
}

.message-item.other {
  align-self: flex-start;
}

.message-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--primary-light), var(--primary));
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 14px;
  flex-shrink: 0;
}

.message-bubble {
  max-width: 70%;
}

.message-content {
  padding: 10px 14px;
  border-radius: 16px;
  font-size: 14px;
  line-height: 1.5;
  word-break: break-word;
}

.message-item.mine .message-content {
  background: var(--primary);
  color: white;
  border-bottom-right-radius: 4px;
}

.message-item.other .message-content {
  background: var(--card);
  color: var(--text-primary);
  border-bottom-left-radius: 4px;
}

.message-time {
  font-size: 10px;
  color: var(--text-caption);
  margin-top: 4px;
  padding: 0 4px;
}

.message-item.mine .message-time {
  text-align: right;
}

.emoji-picker {
  background: var(--card);
  border-top: 1px solid var(--border);
  padding: 12px;
}

.emoji-grid {
  display: grid;
  grid-template-columns: repeat(8, 1fr);
  gap: 4px;
}

.emoji-item {
  font-size: 22px;
  padding: 4px;
  cursor: pointer;
  text-align: center;
}

.emoji-item:active {
  background: var(--divider);
  border-radius: 4px;
}

.media-menu {
  position: absolute;
  bottom: 70px;
  left: 16px;
  background: var(--card);
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.media-btn {
  padding: 10px 16px;
  background: transparent;
  border: none;
  font-size: 14px;
  cursor: pointer;
  text-align: left;
  border-radius: 8px;
}

.media-btn:active {
  background: var(--divider);
}

.media-icon {
  width: 16px;
  height: 16px;
  vertical-align: middle;
  margin-right: 4px;
}

.chat-input-area {
  padding: 12px 16px;
  background: var(--card);
  border-top: 1px solid var(--border);
  display: flex;
  gap: 8px;
  align-items: center;
}

.tool-btn {
  width: 36px;
  height: 36px;
  background: var(--divider);
  border: none;
  border-radius: 50%;
  font-size: 18px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.tool-btn:active {
  background: var(--border);
}

.chat-input {
  flex: 1;
  height: 40px;
  padding: 0 16px;
  border: 1px solid var(--border);
  border-radius: 20px;
  font-size: 14px;
  outline: none;
}

.chat-input:focus {
  border-color: var(--primary);
}

.chat-send-btn {
  width: 60px;
  height: 40px;
  background: var(--primary);
  color: white;
  border: none;
  border-radius: 20px;
  font-size: 14px;
  cursor: pointer;
}
</style>
