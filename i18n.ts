// Simple i18n for wechat mini program
const messages = {
  'zh-Hans': {
    discovery: { title: '附近发现', filter: { all: '全部', healthy: '健康', needsAttention: '需关注', injured: '受伤' } }
  },
  en: {
    discovery: { title: 'Nearby', filter: { all: 'All', healthy: 'Healthy', needsAttention: 'Needs Attention', injured: 'Injured' } }
  }
}

const locale = (() => {
  try {
    const sysInfo = uni.getSystemInfoSync()
    return sysInfo.language?.startsWith('zh') ? 'zh-Hans' : 'en'
  } catch {
    return 'zh-Hans'
  }
})()

export function t(key) {
  const keys = key.split('.')
  let value = messages[locale]
  for (const k of keys) {
    value = value?.[k]
  }
  return value || key
}

export const i18n = { t }
export const setLocale = () => {}
export const getLocale = () => locale