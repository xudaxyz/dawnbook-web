import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import './assets/css/style.css'
import App from './App.vue'
// 导入路由配置
import router from './router'
// 导入vue-lazyload插件
import VueLazyload from 'vue-lazyload'

// 创建Pinia实例
const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)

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

// 配置Font Awesome
import { library } from '@fortawesome/fontawesome-svg-core'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import {
    // 常用实心图标
    faSearch,
    faPenToSquare,
    faBell,
    faSun,
    faMoon,
    faUser,
    faFile,
    faChartLine,
    faSignOut,
    faThumbsUp,
    faCommentDots,
    faTrash,
    faBars,
    faChevronDown,
    faHome,
    faBook,
    faFire,
    faBookmark,
    faDownload,
    faLightbulb,
    faChartBar,
    faSyncAlt,
    faBolt,
    faEye,
    faFileLines,
    faFileCircleCheck,
    faTags,
    faChevronRight,
    faQuestionCircle,
    faExpand,
    // 管理员相关图标
    faChartPie,
    faFolder,
    faComments,
    faUsers,
    faGear,
    // 其他常用图标
    faChevronUp,
    faSpinner,
    faFloppyDisk,
    faRotateRight,
    faCheck,
    faCalendarAlt,
    faCalendar,
    faRotateLeft,
    faCamera,
    faMars,
    faVenus,
    faBan,
    faTrashCan,
    faPlus,
    faLock,
    faArrowUp,
    faArrowDown,
    // 缺失的图标
    faClock,
    faStar,
    faShareAlt,
    faFlag,
    faFileAlt,
    faTimes,
    faShare,
    // ArticleStats.vue中使用的图标
    faHeart,
    faComment,
    faUserFriends,
    // 注册页面使用的图标
    faEnvelope,
    faArrowLeft,
    // UserDetail.vue中使用的图标
    faCircleInfo,
    faKey,
    faEllipsisH,
    faToggleOn
} from '@fortawesome/free-solid-svg-icons'
import {
  // 常用常规图标
  faThumbsUp as farThumbsUp,
  faFile as farFile,
  faStar as farStar
} from '@fortawesome/free-regular-svg-icons'

// 添加图标到库
library.add(
  faSearch,
  faPenToSquare,
  faBell,
  faSun,
  faMoon,
  faUser,
  faFile,
  faChartLine,
  faSignOut,
  faThumbsUp,
  faCommentDots,
  faTrash,
  faBars,
  faChevronDown,
  faHome,
  faBook,
  faFire,
  faBolt,
  faEye,
  faFileLines,
  faFileCircleCheck,
  faTags,
  faChevronRight,
  faQuestionCircle,
  faExpand,
  // 管理员相关图标
  faChartPie,
  faFolder,
  faComments,
  faUsers,
  faArrowLeft,
  faGear,
  // 其他常用图标
  faChevronUp,
  faSpinner,
  faFloppyDisk,
  faRotateRight,
  faCheck,
  faCalendarAlt,
  faCalendar,
  faRotateLeft,
  faCamera,
  faMars,
  faVenus,
  faBan,
  faTrashCan,
  faPlus,
  faLock,
  faArrowUp,
  faArrowDown,
  // 缺失的图标
  faClock,
  faStar,
  faShareAlt,
  faFlag,
  faFileAlt,
  faTimes,
  faShare,
  faHeart,
  faComment,
  // 注册页面使用的图标
  faEnvelope,
  // UserDetail.vue中使用的图标
  faCircleInfo,
  faUserFriends,
  faKey,
  faEllipsisH,
  faToggleOn,
  // 常规图标
  farThumbsUp,
  farFile,
  faBookmark,
  faDownload,
  faLightbulb,
  faChartBar,
  faSyncAlt,
  farStar
)

// 注册全局Font Awesome组件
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
