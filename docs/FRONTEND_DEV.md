# 🐱 猫猫在哪 - 前端开发文档

## 一、项目概述

### 1.1 项目信息

| 项目 | 信息 |
|------|------|
| **项目名称** | cat-where / 猫猫在哪 |
| **技术框架** | Uni-app (Vue 3 + TypeScript) |
| **目标平台** | iOS、Android、微信小程序 |
| **设计稿** | prototype.html |

### 1.2 技术选型

| 分类 | 技术选型 | 说明 |
|------|---------|------|
| 核心框架 | Uni-app | 跨平台开发，一次代码多端运行 |
| 开发语言 | TypeScript | 类型安全，提高代码质量 |
| 状态管理 | Pinia | Vue 3 官方推荐状态管理 |
| 地图SDK | 高德地图 (中国) / Google Maps (北美) | 根据地区自动切换 |
| 国际化 | vue-i18n | 多语言支持 |
| UI组件 | uni-ui | Uni-app 官方组件库 |
| CSS预处理 | SCSS | 样式复用和变量管理 |

---

## 二、跨平台架构

### 2.1 项目初始化

```bash
# 使用 HBuilderX 创建项目
npx degit dcloudio/uni-preset-vue#vite-ts my-app

# 或使用 CLI
npm install -g @vue/cli
npm init -y
```

### 2.2 跨平台条件编译

#### 平台判断

```typescript
// 平台判断
import { platform } from '@/utils/platform'

// 条件编译示例
#ifdef APP-PLUS
  // 仅 App 端
#endif

#ifdef MP-WEIXIN
  // 仅微信小程序
#endif

// JS 中判断平台
uni.getSystemInfo({
  success: (info) => {
    if (info.platform === 'android') {
      // Android
    } else if (info.platform === 'ios') {
      // iOS
    }
  }
})
```

#### 平台差异处理文件

```
src/
├── platform/
│   ├── index.ts              # 平台统一导出
│   ├── amap.ts               # 高德地图封装
│   ├── google-map.ts         # 谷歌地图封装
│   └── map-factory.ts        # 地图工厂，根据地区返回对应实现
```

### 2.3 目录规范

```
src/
├── api/                      # API 接口
├── assets/                   # 静态资源
│   ├── images/
│   ├── icons/
│   └── locales/              # 多语言文件
├── components/               # 公共组件
│   ├── common/               # 通用组件
│   └── business/             # 业务组件
├── hooks/                    # Composition API 逻辑复用
├── pages/                    # 页面
├── platform/                 # 平台差异化代码
│   ├── amap/                 # 高德地图相关
│   └── google-map/           # 谷歌地图相关
├── router/                   # 路由配置
├── store/                    # Pinia 状态管理
├── styles/                   # 全局样式
│   ├── variables.scss        # SCSS 变量
│   ├── mixins.scss           # 混合宏
│   └── global.scss           # 全局样式
├── types/                    # TypeScript 类型定义
├── utils/                    # 工具函数
├── App.vue
└── main.ts
```

---

## 三、地图功能

### 3.1 地图工厂模式

```typescript
// map-factory.ts
import { getLocaleConfig } from '@/utils/locale'

export type MapInstance = {
  initMap(el: string, options: MapOptions): void
  addMarker(options: MarkerOptions): void
  getCurrentPosition(): Promise<Position>
  destroy(): void
}

export function createMapInstance(): MapInstance {
  const region = getLocaleConfig().region

  if (region === 'CN') {
    return new AMapAdapter()
  } else {
    return new GoogleMapAdapter()
  }
}
```

### 3.2 高德地图配置 (中国)

```typescript
// amap.ts
import AMap from 'vue-amap'  // uni-app 的高德地图插件

export class AMapAdapter implements MapInstance {
  private map: any

  initMap(el: string, options: MapOptions) {
    // 使用 uni-app 的 map 组件，配置高德地图
    this.map = uni.createMapContext(el, this)
  }

  async getCurrentPosition(): Promise<Position> {
    return new Promise((resolve, reject) => {
      uni.getLocation({
        type: 'gcj02',
        success: (res) => {
          resolve({
            lat: res.latitude,
            lng: res.longitude
          })
        },
        fail: reject
      })
    })
  }
}
```

### 3.3 谷歌地图配置 (北美)

```typescript
// google-map.ts
declare const google: any

export class GoogleMapAdapter implements MapInstance {
  private map: any

  initMap(el: string, options: MapOptions) {
    this.map = new google.maps.Map(document.getElementById(el), {
      center: { lat: options.center.lat, lng: options.center.lng },
      zoom: options.zoom
    })
  }

  async getCurrentPosition(): Promise<Position> {
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          resolve({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude
          })
        },
        reject
      )
    })
  }
}
```

### 3.4 地图组件封装

```vue
<!-- components/business/map/index.vue -->
<template>
  <view class="map-container">
    <map
      id="mainMap"
      class="map"
      :latitude="center.lat"
      :longitude="center.lng"
      :scale="scale"
      :markers="markers"
      @markertap="onMarkerTap"
      @tap="onMapTap"
    />
  </view>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { createMapInstance, type MapInstance } from '@/platform/map-factory'

const props = defineProps<{
  height?: string
}>()

const mapInstance = ref<MapInstance | null>(null)
const center = ref({ lat: 31.2304, lng: 121.4737 })  // 上海
const scale = ref(14)
const markers = ref([])

onMounted(() => {
  mapInstance.value = createMapInstance()
})

async function getCurrentLocation() {
  if (mapInstance.value) {
    const pos = await mapInstance.value.getCurrentPosition()
    center.value = pos
  }
}
</script>
```

---

## 四、国际化 (i18n)

### 4.1 语言列表

| 语言 | 代码 | 地区 |
|------|------|------|
| 英语 | en | 北美/全球 |
| 简体中文 | zh-Hans | 中国 |
| 繁体中文 | zh-Hant | 台湾/香港 |
| 日语 | ja | 日本 |
| 韩语 | ko | 韩国 |
| 西班牙语 | es | 西班牙/拉美 |
| 法语 | fr | 法国 |
| 德语 | de | 德国 |
| 俄语 | ru | 俄罗斯 |
| 印地语 | hi | 印度 |
| 葡萄牙语 | pt | 葡萄牙/巴西 |
| 马来语 | ms | 马来西亚 |
| 印尼语 | id | 印度尼西亚 |
| 泰语 | th | 泰国 |

### 4.2 目录结构

```
src/
├── locales/
│   ├── index.ts              # 导出所有语言
│   ├── en.json               # 英语
│   ├── zh-Hans.json          # 简体中文
│   ├── zh-Hant.json          # 繁体中文
│   ├── ja.json               # 日语
│   ├── ko.json               # 韩语
│   ├── es.json               # 西班牙语
│   ├── fr.json               # 法语
│   ├── de.json               # 德语
│   ├── ru.json               # 俄语
│   ├── hi.json               # 印地语
│   ├── pt.json               # 葡萄牙语
│   ├── ms.json               # 马来语
│   ├── id.json               # 印尼语
│   └── th.json               # 泰语
```

### 4.3 基础翻译文件示例

```json
// locales/zh-Hans.json
{
  "app": {
    "name": "猫猫在哪",
    "slogan": "帮助每一只流浪猫找到家"
  },
  "nav": {
    "discovery": "发现",
    "map": "地图",
    "publish": "发布",
    "chat": "私信",
    "profile": "我的"
  },
  "discovery": {
    "title": "附近发现",
    "filter": {
      "all": "全部",
      "healthy": "健康",
      "needsAttention": "需关注",
      "injured": "受伤"
    },
    "loadMore": "上拉加载更多"
  },
  "cat": {
    "status": {
      "healthy": "健康",
      "needsAttention": "需关注",
      "injured": "受伤",
      "adopted": "已领养"
    },
    "detail": {
      "follow": "关注",
      "liked": "已点赞",
      "comment": "评论",
      "share": "分享"
    }
  },
  "profile": {
    "title": "我的",
    "posts": "发布",
    "follows": "关注",
    "editBg": "编辑背景",
    "editAvatar": "编辑头像",
    "editNickname": "编辑昵称"
  },
  "userProfile": {
    "title": "用户信息",
    "posts": "发布",
    "follows": "关注",
    "sendMessage": "私信"
  },
  "common": {
    "confirm": "确认",
    "cancel": "取消",
    "save": "保存",
    "delete": "删除",
    "edit": "编辑",
    "loading": "加载中...",
    "noData": "暂无数据",
    "error": "加载失败"
  }
}
```

### 4.4 国际化配置

```typescript
// i18n/index.ts
import { createI18n } from 'vue-i18n'
import messages from './locales'

// 获取系统语言
function getSystemLocale(): string {
  const sys = uni.getSystemInfoSync()
  const locale = sys.language || 'zh-Hans'

  // 映射到支持的语言
  const localeMap: Record<string, string> = {
    'zh-Hans': 'zh-Hans',
    'zh-Hant': 'zh-Hant',
    'zh': 'zh-Hans',
    'en': 'en',
    'ja': 'ja',
    'ko': 'ko',
    'es': 'es',
    'fr': 'fr',
    'de': 'de',
    'ru': 'ru',
    'hi': 'hi',
    'pt': 'pt',
    'ms': 'ms',
    'id': 'id',
    'th': 'th'
  }

  return localeMap[locale] || 'en'
}

export const i18n = createI18n({
  legacy: false,
  locale: getSystemLocale(),
  fallbackLocale: 'en',
  messages
})

// 切换语言
export function setLocale(locale: string) {
  i18n.global.locale.value = locale
  uni.setStorageSync('locale', locale)
}
```

### 4.5 组件中使用

```vue
<template>
  <view class="page">
    <text>{{ t('nav.discovery') }}</text>
    <button @click="changeLang">切换语言</button>
  </view>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'

const { t, locale } = useI18n()

function changeLang() {
  locale.value = locale.value === 'zh-Hans' ? 'en' : 'zh-Hans'
}
</script>
```

### 4.6 API 翻译请求头

```typescript
// 请求拦截器中添加 Accept-Language
uni.request({
  url: '/api/xxx',
  header: {
    'Accept-Language': locale.value
  }
})
```

---

## 五、页面开发规范

### 5.1 页面模板

```vue
<!-- pages/template.vue -->
<template>
  <view class="page">
    <NavBar :title="t('page.title')" @back="goBack" />

    <scroll-view class="content" scroll-y>
      <!-- 页面内容 -->
    </scroll-view>

    <TabBar v-if="showTabBar" />
  </view>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import NavBar from '@/components/common/nav-bar/index.vue'
import TabBar from '@/components/common/tab-bar/index.vue'

const { t } = useI18n()

const showTabBar = computed(() => {
  // 根据页面判断是否显示
  return true
})

function goBack() {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped>
.page {
  @include page-base;
}

.content {
  @include content-area;
}
</style>
```

### 5.2 样式规范

```scss
// styles/variables.scss
:root {
  // 主色调
  --primary: #FF9B43;
  --primary-dark: #FF6B35;
  --primary-light: #FFB77A;

  // 背景色
  --background: #FFF8F0;
  --card: #FFFFFF;

  // 文字色
  --text-primary: #333333;
  --text-secondary: #666666;
  --text-caption: #999999;

  // 状态色
  --healthy: #4CAF50;
  --needs-attention: #FFC107;
  --injured: #F44336;

  // 其他
  --border: #EEEEEE;
  --divider: #F0F0F0;
  --overlay: rgba(0, 0, 0, 0.5);
}

// mixins.scss
@mixin page-base {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--background);
}

@mixin content-area {
  position: absolute;
  top: 44px;  // navBar 高度
  left: 0;
  right: 0;
  bottom: 83px;  // tabBar 高度
  overflow-y: auto;
}

// 使用
.page {
  @include page-base;
}

.content {
  @include content-area;
}
```

### 5.3 屏幕自适应

本项目需要兼容 iOS、Android、微信小程序等多种设备，屏幕自适应是核心要求。

#### 5.3.1 核心原则

| 原则 | 说明 |
|------|------|
| 使用相对单位 | 优先使用 `%`、`vh`、`dvh`、`flex`，避免固定 `px` |
| 动态视口 | 使用 `100dvh`（动态视口高度）替代 `100vh`，解决移动端浏览器地址栏问题 |
| 安全区域 | 使用 `env(safe-area-inset-*)` 适配刘海屏/水滴屏 |
| Flex 布局 | 使用 Flex 布局实现自适应，避免依赖固定尺寸 |
| 内容优先 | 页面内容填充可用空间，容器高度由内容决定 |

#### 5.3.2 根容器布局

```scss
// App.vue 或页面根容器
html, body, #app {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.phone-frame {
  width: 100%;
  height: 100dvh;  // 动态视口高度，自动处理浏览器地址栏
  display: flex;
  flex-direction: column;
  // 适配 iPhone 底部安全区
  padding-bottom: env(safe-area-inset-bottom);
}
```

#### 5.3.3 页面结构自适应

```
┌─────────────────────────┐
│      Status Bar (44px)  │  ← min-height: 44px; padding-top: env(safe-area-inset-top)
├─────────────────────────┤
│                         │
│                         │
│      Main Content       │  ← flex: 1; overflow-y: auto
│      (可滚动区域)        │
│                         │
│                         │
├─────────────────────────┤
│      Tab Bar (83px)     │  ← min-height: 83px; padding-bottom: env(safe-area-inset-bottom)
└─────────────────────────┘
```

#### 5.3.4 状态栏自适应

```scss
.status-bar {
  min-height: 44px;  // 使用 min-height 而非固定 height
  padding-top: env(safe-area-inset-top);  // iPhone 刘海屏适配
  display: flex;
  justify-content: space-between;
  align-items: center;
}
```

#### 5.3.5 底部导航栏自适应

```scss
.tab-bar {
  min-height: 83px;  // 使用 min-height 而非固定 height
  padding-bottom: env(safe-area-inset-bottom);  // iPhone 底部安全区
  display: flex;
  align-items: center;
}
```

#### 5.3.6 内容区域自适应

```scss
.page-container {
  flex: 1;  // 占据剩余空间
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.content-scroll {
  flex: 1;
  overflow-y: auto;
  // iOS 滚动优化
  -webkit-overflow-scrolling: touch;
  overscroll-behavior-y: contain;
}
```

#### 5.3.7 列表项自适应

```scss
.cat-card {
  width: 100%;  // 宽度自适应容器
  min-height: 120px;  // 设置最小高度
  margin-bottom: 12px;  // 间距使用固定值
}

.cat-card-image {
  width: 100%;
  height: 180px;  // 图片区域高度可按设计调整
}
```

#### 5.3.8 字体大小适配

```scss
// 按设计稿基准 375px 宽度，使用 rpx 进行缩放
// rpx = 设计稿像素 / 375 * 100

.title {
  font-size: 32rpx;  // 替代 32px
}

.body {
  font-size: 28rpx;  // 替代 28px
}

.caption {
  font-size: 24rpx;  // 替代 24px
}
```

#### 5.3.9 平台差异处理

```typescript
//  utils/screen.ts
export function getScreenInfo() {
  const info = uni.getSystemInfoSync()
  return {
    width: info.screenWidth,
    height: info.screenHeight,
    statusBarHeight: info.statusBarHeight,
    safeAreaInsets: info.safeAreaInsets,  // 包含 safeAreaInsets
    platform: info.platform,
    system: info.system
  }
}

// 组件中使用
const screen = getScreenInfo()
// 安全区域高度
const topSafeHeight = screen.safeAreaInsets?.top || screen.statusBarHeight || 44
const bottomSafeHeight = screen.safeAreaInsets?.bottom || 34
```

#### 5.3.10 Uni-app 原生写法

```vue
<template>
  <view class="page">
    <!-- 状态栏使用 cover-view -->
    <cover-view class="status-bar">
      <!-- 内容 -->
    </cover-view>

    <!-- 页面内容 -->
    <scroll-view class="content" scroll-y>
      <!-- 内容 -->
    </scroll-view>

    <!-- 底部导航使用 cover-view -->
    <cover-view class="tab-bar">
      <!-- 内容 -->
    </cover-view>
  </view>
</template>

<style>
.page {
  width: 100%;
  height: 100vh;  // 或 100%
  display: flex;
  flex-direction: column;
}
</style>
```

#### 5.3.11 注意事项

1. **不要使用固定宽度容器**：主容器宽度始终为 `100%` 或 `100dvh`
2. **避免固定高度元素**：导航栏、标签栏等使用 `min-height` 而非固定 `height`
3. **测试不同屏幕**：在 iPhone SE、iPhone 14 Pro Max、主流 Android 等设备上测试
4. **横屏适配**：如需支持横屏，使用 CSS 媒体查询或监听屏幕旋转事件
5. **深色模式**：考虑系统深色模式，使用 CSS 变量管理颜色

### 5.4 组件规范

```typescript
// components/common/button/index.vue
export interface ButtonProps {
  type?: 'primary' | 'secondary' | 'text'
  size?: 'small' | 'medium' | 'large'
  disabled?: boolean
  loading?: boolean
  icon?: string
}

@Component({
  name: 'AppButton'
})
export default class AppButton extends Vue.extend({
  props: {
    type: { type: String, default: 'primary' },
    size: { type: String, default: 'medium' },
    disabled: { type: Boolean, default: false },
    loading: { type: Boolean, default: false },
    icon: { type: String, default: '' }
  }
}) {}
```

---

## 六、功能模块

### 6.1 发现页面

**功能描述：** 展示附近流浪猫的发现列表，支持筛选

**页面路径：** `pages/discovery/index.vue`

**数据结构：**

```typescript
interface Cat {
  id: string
  geohash: string
  creatorId: string
  createdAt: string
}

interface CatInfo {
  id: string
  catId: string              // 关联的猫
  publisherId: string
  content: string
  photos: string[]
  status: CatStatus
  createdAt: string
}

interface CatRecord {
  cat: Cat
  latestCatInfo: CatInfo     // 最新的一条信息
  catInfoCount: number       // 该猫的累计信息数
  publisher: UserSimple
  likeCount: number
  followCount: number
  commentCount: number
}
```

**组件：**
- `CatCard` - 猫猫卡片
- `FilterChips` - 筛选标签
- `LoadMore` - 加载更多

### 6.2 猫猫详情页

**功能描述：** 展示猫猫详细信息，支持点赞、评论、分享

**页面路径：** `pages/cat-detail/index.vue`

**数据结构：**

```typescript
interface CatDetail {
  cat: Cat
  catInfos: CatInfo[]        // 所有追加信息，按时间倒序
  comments: Comment[]
  nearbyCats: CatSimple[]
}
```

**组件：**
- `CatGallery` - 图片/视频展示
- `CatInfo` - 基本信息
- `ActionBar` - 操作栏（关注、点赞、评论、分享）
- `CommentSection` - 评论列表
- `CommentItem` - 评论项（点击进入用户信息页）

### 6.3 用户信息页

**功能描述：** 展示用户信息、发布列表，提供私信入口

**页面路径：** `pages/user-profile/index.vue`

**入口：**
- 附近发现点击发布者
- 猫猫详情点击评论者

**数据结构：**

```typescript
interface UserProfile {
  id: string
  nickname: string
  avatar: string
  bio?: string
  postCount: number
  followCount: number
  posts: CatSimple[]
}
```

### 6.4 个人中心

**功能描述：** 用户个人信息管理

**页面路径：** `pages/profile/index.vue`

**功能点：**
- 背景编辑（点击触发上传/选择）
- 头像编辑
- 昵称编辑
- 发布/关注统计
- 功能菜单

### 6.5 私信功能

**流程：**
1. 进入用户信息页
2. 点击私信按钮
3. 跳转聊天详情页
4. 进行对话

---

## 七、API 规范

### 7.1 基础配置

```typescript
// api/config.ts
interface ApiConfig {
  baseURL: string
  timeout: number
}

const config: Record<string, ApiConfig> = {
  CN: {
    baseURL: 'https://api.cn.catwhere.com',
    timeout: 10000
  },
  GLOBAL: {
    baseURL: 'https://api.catwhere.com',
    timeout: 10000
  }
}

export const apiConfig = config[getRegion()]
```

### 7.2 请求封装

```typescript
// api/request.ts
interface RequestOptions {
  url: string
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  data?: any
  header?: Record<string, string>
}

export function request(options: RequestOptions) {
  return new Promise((resolve, reject) => {
    uni.request({
      url: apiConfig.baseURL + options.url,
      method: options.method || 'GET',
      data: options.data,
      header: {
        'Content-Type': 'application/json',
        'Accept-Language': locale.value,
        ...options.header
      },
      timeout: apiConfig.timeout,
      success: (res) => {
        if (res.statusCode === 200) {
          resolve(res.data)
        } else {
          reject(res.data)
        }
      },
      fail: reject
    })
  })
}
```

### 7.3 API 模块

```typescript
// api/modules/cat.ts
export const catApi = {
  list: (params: { page: number; filter?: string }) =>
    request({ url: '/cats', data: params }),

  detail: (id: string) =>
    request({ url: `/cats/${id}` }),

  create: (data: CatCreateDto) =>
    request({ url: '/cats', method: 'POST', data }),

  like: (id: string) =>
    request({ url: `/cats/${id}/like`, method: 'POST' }),

  comment: (id: string, content: string) =>
    request({ url: `/cats/${id}/comments`, method: 'POST', data: { content } })
}

// api/modules/user.ts
export const userApi = {
  profile: (id: string) =>
    request({ url: `/users/${id}` }),

  posts: (id: string, params: { page: number }) =>
    request({ url: `/users/${id}/posts`, data: params }),

  update: (data: UserUpdateDto) =>
    request({ url: '/users/me', method: 'PUT', data })
}
```

---

## 八、第三方集成

### 8.1 高德地图 (中国)

**插件：** `vue-amap` 或 uni-app 官方 map 组件 + 高德 SDK

**配置：**
```json
// manifest.json
{
  "app-plus": {
    "distribute": {
      "android": {
        "permissions": [
          "<uses-permission android:name=\"android.permission.ACCESS_FINE_LOCATION\"/>"
        ]
      }
    }
  }
}
```

### 8.2 谷歌地图 (北美)

**方式：** WebView 嵌入 Google Maps JS API

**配置：**
```typescript
// index.html
<script src="https://maps.googleapis.com/maps/api/js?key=YOUR_API_KEY"></script>
```

### 8.3 微信登录

```typescript
// utils/wechat.ts
export function wechatLogin() {
  return new Promise((resolve, reject) => {
    // #ifdef MP-WEIXIN
    uni.login({
      provider: 'weixin',
      success: (res) => {
        // 获取 code
        request({ url: '/auth/wechat', data: { code: res.code } })
          .then(resolve)
          .catch(reject)
      },
      fail: reject
    })
    // #endif
  })
}
```

---

## 九、多语言支持

### 9.1 翻译贡献指南

```markdown
## 翻译指南

1. 所有用户可见的文本都需要翻译
2. 占位符使用 {{name}} 格式
3. 复数形式参考: {{count}} 条评论 / {{count}} 条评论
4. 保持语气一致，友好、亲切
5. 专有名词保持原文，如: CatWhere, Geohash
```

### 9.2 语言检测优先级

1. 用户手动选择（优先级最高）
2. 本地存储的偏好设置
3. 系统语言
4. 默认英语

---

## 十、注意事项

### 10.1 微信小程序限制

- 不支持 `position: fixed` 在页面顶部/底部（使用 cover-view）
- 组件样式隔离需要注意
- 请求需要加入域名白名单
- 需要 HTTPS

### 10.2 App 端注意事项

- iOS 需要适配安全区域（刘海屏）
- Android 需要处理返回键
- 原生插件使用需要申请权限

### 10.3 通用规范

- 所有中文需要使用 i18n，不允许硬编码
- 尺寸使用 rpx 或 %，避免使用固定 px
- 图片资源需要压缩优化
- 代码提交需要符合 ESLint 规范

---

## 附录

### A. 开发时间估算

| 模块 | 工期 |
|------|------|
| 项目初始化 + 框架搭建 | 2天 |
| 地图功能（双地图支持） | 3天 |
| 发现/详情页 | 3天 |
| 用户信息页 + 个人中心 | 2天 |
| 私信功能 | 2天 |
| 国际化（14种语言） | 3天 |
| 样式适配 + 细节优化 | 2天 |
| **总计** | **17天** |

### B. 里程碑

```
Week 1: 框架搭建 + 核心页面开发
Week 2: 地图功能 + 国际化
Week 3: 完善功能 + 适配优化
```

---

*文档版本：v1.0*
*最后更新：2026-05-25*