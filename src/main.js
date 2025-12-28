import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import './style.css'
import App from './App.vue'
// 导入路由配置
import router from './router'
// 导入vue-lazyload插件
import VueLazyload from 'vue-lazyload'

// 导入本地Font Awesome CSS
import './assets/fontawesome/css/fontawesome.css'

// 创建Pinia实例
const pinia = createPinia()

// 创建Vue应用实例
const app = createApp(App)

// 使用插件
app.use(router)
app.use(pinia)
app.use(ElementPlus)
app.use(VueLazyload, {
  // 配置默认加载图片
  loading: '/loading.svg',
  // 配置默认错误图片
  error: '/error.svg',
  // 预加载高度比例
  preLoad: 1.3,
  // 尝试加载图片次数
  attempt: 1,
  // 监听事件
  listenEvents: ['scroll', 'wheel', 'mousewheel', 'resize', 'animationend', 'transitionend', 'touchmove']
})

// 注册全局Font Awesome组件
import FontAwesomeIcon from './components/FontAwesomeIcon.vue'
app.component('font-awesome-icon', FontAwesomeIcon)

// 初始化 Pinia stores
import { useAuthStore } from './stores/auth'
import { useThemeStore } from './stores/theme'

// 初始化认证状态
const authStore = useAuthStore()
authStore.init()

// 初始化主题
const themeStore = useThemeStore()
themeStore.init()

// 挂载应用
app.mount('#app')
