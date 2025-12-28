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
app.use(VueLazyload)

// 注册全局Font Awesome组件
import FontAwesomeIcon from './components/FontAwesomeIcon.vue'
app.component('font-awesome-icon', FontAwesomeIcon)

// 挂载应用
app.mount('#app')
