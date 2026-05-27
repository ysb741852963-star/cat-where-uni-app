<script setup lang="ts">
import { ref } from 'vue'
import { t } from '@/i18n'
import { useUserStore } from '@/store/user'
const userStore = useUserStore()

const showNicknameEdit = ref(false)
const nicknameInput = ref('')

function editNickname() {
  nicknameInput.value = userStore.userInfo?.nickname || ''
  showNicknameEdit.value = true
}

function saveNickname() {
  if (nicknameInput.value.trim() && userStore.userInfo) {
    userStore.updateUserInfo({
      nickname: nicknameInput.value.trim(),
      initial: nicknameInput.value.trim().charAt(0)
    })
  }
  showNicknameEdit.value = false
}

function cancelEdit() {
  showNicknameEdit.value = false
}

function onAvatarClick() {
  alert('头像修改功能（原型演示中）')
}

function onBgClick() {
  alert('背景修改功能（原型演示中）')
}

function navigateTo(page: string) {
  alert(`${page} - 敬请期待`)
}
</script>

<template>
  <div class="profile-page">
    <div class="nav-bar">
      <span class="nav-bar-title">{{ t('profile.title') }}</span>
    </div>

    <div class="profile-header">
      <div class="profile-bg" @click="onBgClick">
        <span class="profile-bg-edit-icon">📷</span>
      </div>
      <div class="profile-avatar" @click="onAvatarClick">
        {{ userStore.userInfo?.initial || '游' }}
      </div>
      <div class="profile-info">
        <div class="profile-name" @click="editNickname" v-if="!showNicknameEdit">
          {{ userStore.userInfo?.nickname || '游客' }}
          <span class="edit-icon">✏️</span>
        </div>
        <div class="nickname-edit" v-else>
          <input
            class="nickname-input"
            v-model="nicknameInput"
            @keyup.enter="saveNickname"
            @blur="saveNickname"
          />
          <div class="nickname-actions">
            <span class="nickname-btn cancel" @click="cancelEdit">{{ t('common.cancel') }}</span>
            <span class="nickname-btn save" @click="saveNickname">{{ t('common.save') }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="profile-stats-card">
      <div class="profile-stat">
        <span class="profile-stat-value">5</span>
        <span class="profile-stat-label">{{ t('profile.posts') }}</span>
      </div>
      <div class="profile-stat">
        <span class="profile-stat-value">8</span>
        <span class="profile-stat-label">{{ t('profile.follows') }}</span>
      </div>
    </div>

    <div class="profile-menu">
      <div class="profile-menu-card">
        <div class="profile-menu-item" @click="navigateTo('my-posts')">
          <div class="profile-menu-item-left">
            <span class="profile-menu-icon">📝</span>
            <span class="profile-menu-text">我的发布</span>
          </div>
          <span class="profile-menu-arrow">></span>
        </div>
        <div class="profile-menu-item" @click="navigateTo('favorite-cats')">
          <div class="profile-menu-item-left">
            <span class="profile-menu-icon">🐱</span>
            <span class="profile-menu-text">关注的猫猫</span>
          </div>
          <span class="profile-menu-arrow">></span>
        </div>
        <div class="profile-menu-item" @click="navigateTo('notifications')">
          <div class="profile-menu-item-left">
            <span class="profile-menu-icon">🔔</span>
            <span class="profile-menu-text">消息通知</span>
          </div>
          <span class="profile-menu-arrow">></span>
        </div>
        <div class="profile-menu-item" @click="navigateTo('settings')">
          <div class="profile-menu-item-left">
            <span class="profile-menu-icon">⚙️</span>
            <span class="profile-menu-text">设置</span>
          </div>
          <span class="profile-menu-arrow">></span>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.profile-page {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--background);
}

.nav-bar {
  height: 44px;
  background: var(--card);
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid var(--border);
}

.nav-bar-title {
  font-size: 16px;
  font-weight: 600;
}

.profile-header {
  position: relative;
  background: var(--card);
}

.profile-bg {
  width: 100%;
  height: 120px;
  background: linear-gradient(135deg, var(--primary-light) 0%, var(--primary) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.profile-bg-edit-icon {
  font-size: 24px;
  opacity: 0;
  transition: opacity 0.2s;
}

.profile-bg:active .profile-bg-edit-icon {
  opacity: 0.7;
}

.profile-avatar {
  position: absolute;
  top: 80px;
  left: 50%;
  transform: translateX(-50%);
  width: 64px;
  height: 64px;
  border-radius: 50%;
  border: 3px solid var(--card);
  background: linear-gradient(135deg, var(--primary-light), var(--primary));
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 28px;
  cursor: pointer;
}

.profile-info {
  text-align: center;
  margin-top: 40px;
  padding: 0 16px 16px;
}

.profile-name {
  font-size: 18px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
}

.edit-icon {
  font-size: 12px;
  opacity: 0.5;
}

.nickname-edit {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.nickname-input {
  height: 36px;
  padding: 0 12px;
  border: 1px solid var(--primary);
  border-radius: 8px;
  font-size: 16px;
  text-align: center;
  outline: none;
}

.nickname-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
}

.nickname-btn {
  font-size: 14px;
  cursor: pointer;
}

.nickname-btn.cancel {
  color: var(--text-caption);
}

.nickname-btn.save {
  color: var(--primary);
  font-weight: 500;
}

.profile-stats-card {
  display: flex;
  justify-content: center;
  gap: 48px;
  padding: 20px;
  background: var(--card);
  margin: 16px;
  border-radius: 12px;
}

.profile-stat {
  text-align: center;
}

.profile-stat-value {
  font-size: 20px;
  font-weight: 600;
  color: var(--primary);
  display: block;
}

.profile-stat-label {
  font-size: 12px;
  color: var(--text-caption);
}

.profile-menu {
  padding: 0 16px;
}

.profile-menu-card {
  background: var(--card);
  border-radius: 12px;
}

.profile-menu-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 16px;
  border-bottom: 1px solid var(--divider);
  cursor: pointer;
}

.profile-menu-item:last-child {
  border-bottom: none;
}

.profile-menu-item-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.profile-menu-icon {
  font-size: 20px;
}

.profile-menu-text {
  font-size: 14px;
}

.profile-menu-arrow {
  color: var(--text-caption);
}
</style>