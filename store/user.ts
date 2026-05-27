import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface UserInfo {
  id: string
  nickname: string
  initial: string
  gradient: string
  avatar?: string
  bg?: string
  phone?: string
  publishCount: number
  followCount: number
}

export const useUserStore = defineStore('user', () => {
  const token = ref<string | null>(null)
  const userInfo = ref<UserInfo | null>(null)
  const isLoggedIn = ref(false)

  function init() {
    const storedToken = uni.getStorageSync('token')
    const storedUserInfo = uni.getStorageSync('userInfo')

    if (storedToken && storedUserInfo) {
      token.value = storedToken
      userInfo.value = JSON.parse(storedUserInfo)
      isLoggedIn.value = true
    }
  }

  function login(info: UserInfo, authToken: string) {
    token.value = authToken
    userInfo.value = info
    isLoggedIn.value = true

    uni.setStorageSync('token', authToken)
    uni.setStorageSync('userInfo', JSON.stringify(info))
  }

  function logout() {
    token.value = null
    userInfo.value = null
    isLoggedIn.value = false

    uni.removeStorageSync('token')
    uni.removeStorageSync('userInfo')
  }

  function updateUserInfo(updates: Partial<UserInfo>) {
    if (userInfo.value) {
      userInfo.value = { ...userInfo.value, ...updates }
      uni.setStorageSync('userInfo', JSON.stringify(userInfo.value))
    }
  }

  return {
    token,
    userInfo,
    isLoggedIn,
    init,
    login,
    logout,
    updateUserInfo
  }
})