<template>
  <header class="app-header">
    <div class="header-content">
      <!-- Logo区域 -->
      <div class="logo">
        <router-link to="/index">
          <h1>Dawn Book</h1>
        </router-link>
      </div>

      <!-- 主导航菜单-->
      <nav class="main-nav">
        <ul>
          <li>
            <router-link to="/index?type=recommend"
                         :class="{ active: activeNav === 'recommend' }">
              推荐
            </router-link>
          </li>
          <li>
            <router-link to="/hot-articles"
                         :class="{ active: activeNav === 'hot' }">
              热门
            </router-link>
          </li>
        </ul>
      </nav>

      <!-- 搜索区域 -->
      <div class="search-area">
        <el-input v-model="searchQuery" placeholder="搜索文章、项目" @keyup.enter="handleSearch" clearable>
          <template #suffix>
            <font-awesome-icon :icon="['fas', 'search']" size="1x"></font-awesome-icon>
          </template>
        </el-input>
      </div>
      <div class="write-article">
        <el-button type="warning"
                   size="large"
                   @click="navigateToWriteArticle"
                   class="write-article-btn"
                   link>
          <template #icon>
            <font-awesome-icon :icon="['fas', 'pen-to-square']" size="1x"></font-awesome-icon>
          </template>
          写文章
        </el-button>
      </div>

      <div class="user-actions">
        <!-- 主题切换按钮 - 所有用户可见 -->
        <el-tooltip :content="themeStore.isDarkMode ? '切换日间模式' : '切换夜间模式'" placement="bottom" effect="dark">
          <div class="theme-toggle" @click="themeStore.toggleTheme">
            <font-awesome-icon :icon="themeStore.isDarkMode ? ['fas', 'sun'] : ['fas', 'moon']" size="1x"></font-awesome-icon>
          </div>
        </el-tooltip>
        
        <!-- 未登录状态显示登录注册按钮-->
        <template v-if="!authStore.isLoggedIn">
          <el-button type="primary" size="default" @click="handleLogin">登录</el-button>
          <el-button type="success" size="default" @click="handleRegister">注册</el-button>
        </template>

        <!-- 已登录状态显示通知和用户头像下拉框 -->
        <template v-else>
          <!-- 通知图标 -->
          <el-tooltip content="通知" placement="bottom" effect="dark">
            <div class="notification-icon" @click="goToNotifications">
              <font-awesome-icon :icon="['fas', 'bell']" size="1x"></font-awesome-icon>
              <span v-if="unreadCount > 0" class="unread-badge">{{ unreadCount }}</span>
            </div>
          </el-tooltip>
          
          <div class="user-dropdown">
            <div class="user-avatar" @click.stop="toggleUserDropdown">
              <!-- 使用用户头像, 如果没有则显示默认头像 -->
              <img
                  :src="authStore.userInfo.avatar"
                  alt="用户头像"
                  class="avatar-img"
              />
              <span class="nickname">{{ authStore.userInfo.nickname || '用户' }}</span>
              <!-- 用户下拉菜单 -->
              <div class="dropdown-menu" v-show="showUserDropdown" @click.stop>
                <div class="dropdown-item" @click="goToProfile">
                  <font-awesome-icon :icon="['fas', 'user']" size="1x"></font-awesome-icon>
                  <span>个人中心</span>
                </div>
                <div class="dropdown-item" @click="goToMyArticles">
                  <font-awesome-icon :icon="['fas', 'file']" size="1x"></font-awesome-icon>
                  <span>我的创作</span>
                </div>
                <div class="dropdown-item" @click="goToNotifications">
                  <font-awesome-icon :icon="['fas', 'bell']" size="1x"></font-awesome-icon>
                  <span>通知</span>
                  <span v-if="unreadCount > 0" class="unread-badge">{{ unreadCount }}</span>
                </div>
                <div class="dropdown-item" @click="goToArticleStats">
                  <font-awesome-icon :icon="['fas', 'chart-line']" size="1x"></font-awesome-icon>
                  <span>文章统计</span>
                </div>
                <div class="dropdown-divider"></div>
                <div class="dropdown-item logout" @click="handleLogout">
                  <font-awesome-icon :icon="['fas', 'sign-out']" size="1x"></font-awesome-icon>
                  <span>退出登录</span>
                </div>
              </div>
            </div>
          </div>
        </template>
      </div>

      <!-- 移动端菜单按钮-->
      <div class="mobile-menu-btn" @click="toggleMobileMenu">
        <font-awesome-icon :icon="['fas', 'bars']" size="1x"></font-awesome-icon>
      </div>
    </div>

    <!-- 移动端下拉菜单按钮-->
    <div class="mobile-menu" v-show="showMobileMenu">
      <div class="mobile-menu-content">
        <nav>
          <ul>
            <li>
              <router-link to="/index?type=recommend"
                           @click="showMobileMenu = false"
                           :class="{ active: activeNav === 'recommend' }">
                推荐
              </router-link>
            </li>
            <li>
              <router-link to="/hot-articles"
                           @click="showMobileMenu = false"
                           :class="{ active: activeNav === 'hot' }">
                热门
              </router-link>
            </li>
            
            <!-- 移动端主题切换 - 所有用户可见 -->
            <li @click="themeStore.toggleTheme; showMobileMenu = false">
              <div class="mobile-user-item">
                <font-awesome-icon :icon="themeStore.isDarkMode ? ['fas', 'sun'] : ['fas', 'moon']" class="menu-icon"/>
                <span>{{ themeStore.isDarkMode ? '切换日间模式' : '切换夜间模式' }}</span>
              </div>
            </li>
            
            <!-- 移动端未登录状态-->
            <template v-if="!authStore.isLoggedIn">
              <li>
                <el-button type="primary" size="small" @click="handleLogin; showMobileMenu = false">登录</el-button>
              </li>
              <li>
                <el-button type="default" size="small" @click="handleRegister; showMobileMenu = false">注册</el-button>
              </li>
            </template>

            <!-- 移动端已登录状态-->
            <template v-else>
              <li @click="goToProfile; showMobileMenu = false">
                <div class="mobile-user-item">
                  <font-awesome-icon :icon="['fas', 'user']" class="menu-icon"/>
                  <span>个人中心</span>
                </div>
              </li>
              <li @click="goToMyArticles; showMobileMenu = false">
                <div class="mobile-user-item">
                  <font-awesome-icon :icon="['fas', 'file']" class="menu-icon"/>
                  <span>我的文章</span>
                </div>
              </li>
              <li @click="goToNotifications; showMobileMenu = false">
                <div class="mobile-user-item">
                  <font-awesome-icon :icon="['fas', 'bell']" class="menu-icon"/>
                  <span>通知</span>
                  <span v-if="unreadCount > 0" class="unread-badge">{{ unreadCount }}</span>
                </div>
              </li>
              <li @click="handleLogout">
                <div class="mobile-user-item logout">
                  <span>退出登录</span>
                </div>
              </li>
            </template>
          </ul>
        </nav>
      </div>
    </div>
  </header>
</template>

<script setup>
import {ref, computed, watch, onMounted, onBeforeUnmount} from 'vue'
import {useRouter, useRoute} from 'vue-router'
import { useAuthStore } from '@/stores/auth.js'
import { useThemeStore } from '@/stores/theme.js'

// 导入相关API
import * as notificationApi from '../../api/services/front/notification'

// 路由相关
const router = useRouter()
const route = useRoute()

// 响应式数据
const searchQuery = ref('')
const showMobileMenu = ref(false)
const showUserDropdown = ref(false)
const unreadCount = ref(0)

// 使用登录状态管理Pinia store
const authStore = useAuthStore()

// 使用主题管理Pinia store
const themeStore = useThemeStore()

// 计算当前激活的导航栏
const activeNav = computed(() => {
  if (route.path === '/hot-articles') {
    return 'hot'
  } else if (route.query.type === 'recommend' || (!route.query.type && route.path === '/index')) {
    return 'recommend'
  }
  return 'recommend'
})

// 获取未读通知数量
const fetchUnreadCount = async () => {
  if (authStore.isLoggedIn) {
    try {
      const response = await notificationApi.getUnreadCount()
      if (response.code === 200) {
        unreadCount.value = response.data
      }
    } catch (error) {

    }
  } else {
    unreadCount.value = 0
  }
}

// 处理搜索
const handleSearch = () => {
  if (searchQuery.value.trim()) {
    // 这里可以实现搜索功能, 暂时只打印搜索内容

    // 可以跳转到搜索结果页或在当前页面过滤内容
    router.push({path: '/index', query: {search: searchQuery.value}})
  }
}

// 处理登录
const handleLogin = () => {
  router.push('/login')
}

// 处理注册
const handleRegister = () => {
  router.push('/register')
}

// 导航到写文章页面
const navigateToWriteArticle = () => {
  if (authStore.isLoggedIn) {
    router.push('/write-article')
  } else {
    router.push('/login')
  }
}

// 跳转到通知页面
const goToNotifications = () => {
  showUserDropdown.value = false
  router.push('/notifications')
}

// 跳转到文章统计页面
const goToArticleStats = () => {
  showUserDropdown.value = false
  router.push('/article-stats')
}

// 切换移动端菜单
const toggleMobileMenu = () => {
  showMobileMenu.value = !showMobileMenu.value
}

// 切换用户下拉菜单
const toggleUserDropdown = () => {
  showUserDropdown.value = !showUserDropdown.value
}

// 点击外部区域关闭下拉菜单
const handleClickOutside = (event) => {
  const dropdown = document.querySelector('.user-dropdown')
  if (dropdown && !dropdown.contains(event.target)) {
    showUserDropdown.value = false
  }
}

// 组件挂载时添加事件监听器
onMounted(() => {
  authStore.checkLoginStatus()
  fetchUnreadCount()
  document.addEventListener('click', handleClickOutside)
})

// 组件卸载前移除事件监听器
onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
})

// 处理登出
const handleLogout = () => {
  authStore.logout()
  showUserDropdown.value = false
  unreadCount.value = 0
}

// 跳转到个人中心
const goToProfile = () => {
  showUserDropdown.value = false
  router.push('/profile')
}

// 跳转到我的文章
const goToMyArticles = () => {
  showUserDropdown.value = false
  router.push('/myArticles')
}


// 监听路由变化, 关闭移动端菜单并重新检查登录状态
watch(
    () => route.path,
    () => {
      showMobileMenu.value = false
      // 路由变化时重新检查登录状态, 确保用户登录后UI能及时更新
      authStore.checkLoginStatus()
      // 路由变化时更新未读通知数量
      fetchUnreadCount()
    }
)

// 监听搜索参数变化
watch(
    () => route.query.search,
    (newSearch) => {
      if (newSearch) {
        searchQuery.value = newSearch
      }
    }
)

// 监听登录状态变化, 更新未读通知数量
watch(
    () => authStore.isLoggedIn,
    () => {
      fetchUnreadCount()
    }
)
</script>

<style scoped>
.app-header {
  background-color: var(--header-background);
  box-shadow: var(--shadow-md);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 64px;
  position: relative;
}

.logo h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: var(--primary-color);
}

.logo a {
  text-decoration: none;
  transition: var(--transition-all);
}

.logo a:hover {
  opacity: 0.8;
}

.main-nav ul {
  display: flex;
  list-style: none;
  margin: 0;
  padding: 0;
  gap: 8px;
}

.main-nav li {
  margin-right: 0;
}

.main-nav a {
  color: var(--text-color);
  text-decoration: none;
  font-size: 15px;
  padding: 10px 16px;
  border-radius: var(--border-radius-md);
  transition: var(--transition-all);
  font-weight: 500;
}

.main-nav a:hover,
.main-nav a.active {
  color: var(--primary-color);
  background-color: var(--active-background);
}

.write-article .write-article-btn {
  font-size: 15px;
  padding: 8px 16px;
}

.search-area {
  flex: 1;
  max-width: 320px;
  margin: 0 16px;
}

.user-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

/* 通知图标样式 */
.notification-icon {
  position: relative;
  font-size: 20px;
  cursor: pointer;
  color: var(--text-secondary-color);
  padding: 8px;
  border-radius: 50%;
  transition: var(--transition-all);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
}

.notification-icon:hover {
  color: var(--primary-color);
  background-color: var(--active-background);
  transform: translateY(-1px);
}

/* 主题切换按钮样式 */
.theme-toggle {
  font-size: 20px;
  cursor: pointer;
  color: var(--text-secondary-color);
  padding: 8px;
  border-radius: 50%;
  transition: var(--transition-all);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
}

.theme-toggle:hover {
  color: var(--primary-color);
  background-color: var(--active-background);
  transform: translateY(-1px);
}

/* 未读通知徽章样式 */
.unread-badge {
  position: absolute;
  top: 2px;
  right: 2px;
  min-width: 18px;
  height: 18px;
  background-color: var(--error-color);
  color: white;
  font-size: 11px;
  font-weight: bold;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 6px;
  line-height: 1;
  box-shadow: var(--shadow-md);
  border: 2px solid var(--header-background);
}

/* 分类下拉菜单样式 */
.category-dropdown {
  position: relative;
}

.dropdown-trigger {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--text-color);
  text-decoration: none;
  font-size: 15px;
  padding: 10px 16px;
  border-radius: var(--border-radius-md);
  cursor: pointer;
  transition: var(--transition-all);
  font-weight: 500;
}

.dropdown-trigger:hover {
  color: var(--primary-color);
  background-color: var(--active-background);
}

.category-dropdown-menu {
  position: absolute;
  top: 100%;
  left: 0;
  background-color: var(--card-background);
  border-radius: var(--border-radius-lg);
  box-shadow: var(--shadow-lg);
  min-width: 140px;
  z-index: 1001;
  margin-top: 4px;
  border: 1px solid var(--border-color);
  overflow: hidden;
}

.category-dropdown-menu .dropdown-item {
  display: block;
  padding: 12px 16px;
  color: var(--text-color);
  text-decoration: none;
  transition: var(--transition-all);
  font-size: 14px;
  font-weight: 500;
}

.category-dropdown-menu .dropdown-item:hover {
  background-color: var(--active-background);
  color: var(--primary-color);
  padding-left: 20px;
}

/* 移动端菜单按钮*/
.mobile-menu-btn {
  display: none;
  font-size: 24px;
  cursor: pointer;
  color: var(--text-secondary-color);
  padding: 8px;
  border-radius: var(--border-radius-md);
  transition: var(--transition-all);
}

.mobile-menu-btn:hover {
  color: var(--primary-color);
  background-color: var(--active-background);
}

/* 移动端下拉菜单*/
.mobile-menu {
  display: none;
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background-color: var(--card-background);
  box-shadow: var(--shadow-lg);
  z-index: 999;
  border-top: 1px solid var(--border-color);
  animation: fadeIn 0.2s ease-out;
}

.mobile-menu-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 16px 24px;
}

.mobile-menu ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

/* 用户头像下拉框样式*/
.user-dropdown {
  position: relative;
  cursor: pointer;
}

.user-avatar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 24px;
  transition: var(--transition-all);
  border: 1px solid transparent;
  position: relative;
}

.user-avatar:hover {
  background-color: var(--hover-background);
  border-color: var(--border-color);
  transform: translateY(-1px);
}

.avatar-img {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
}

.nickname {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-color);
  max-width: 80px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dropdown-menu {
  position: absolute;
  top: 100%;
  right: 0;
  background-color: var(--card-background);
  border-radius: var(--border-radius-lg);
  box-shadow: var(--shadow-lg);
  min-width: 130px;
  margin-top: 4px;
  z-index: 1001;
  border: 1px solid var(--border-color);
  overflow: hidden;
  animation: fadeIn 0.2s ease-out;
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  cursor: pointer;
  transition: var(--transition-all);
  font-size: 14px;
  font-weight: 500;
  color: var(--text-color);
}

.dropdown-item:hover {
  background-color: var(--hover-background);
  color: var(--primary-color);
  padding-left: 20px;
}

.dropdown-item.logout:hover {
  background-color: #fff1f0;
  color: var(--error-color);
}

.dropdown-divider {
  height: 1px;
  background-color: var(--border-color);
  margin: 4px 0;
}

.menu-icon {
  font-size: 16px;
  width: 16px;
  height: 16px;
  color: var(--text-secondary-color);
  transition: var(--transition-colors);
}

.dropdown-item:hover .menu-icon {
  color: var(--primary-color);
}

/* 移动端下拉菜单*/
.mobile-menu li {
  margin-bottom: 12px;
  padding: 8px 0;
  border-bottom: 1px solid var(--border-color);
}

.mobile-menu li:last-child {
  border-bottom: none;
  margin-bottom: 0;
}

/* 移动端分类导航样式*/
.mobile-category {
  margin: 12px 0;
  padding: 12px 0;
}

.mobile-category-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 12px;
  color: var(--text-color);
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
}

.mobile-category-list {
  list-style: none;
  padding-left: 20px;
  margin: 12px 0;
}

.mobile-category-list li {
  margin-bottom: 8px;
  padding: 8px 0;
  border-bottom: none;
}

.mobile-category-list li a {
  color: var(--text-secondary-color);
  text-decoration: none;
  font-size: 14px;
  transition: var(--transition-colors);
  font-weight: 500;
}

.mobile-category-list li a:hover {
  color: var(--primary-color);
}

.mobile-menu a {
  color: var(--text-color);
  text-decoration: none;
  font-size: 16px;
  display: block;
  padding: 12px 0;
  transition: var(--transition-colors);
  font-weight: 500;
}

.mobile-user-item {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 15px;
  font-weight: 500;
  color: var(--text-color);
  padding: 12px 0;
}

.mobile-user-item.logout {
  color: var(--error-color);
}

.mobile-menu a:hover,
.mobile-menu a.active {
  color: var(--primary-color);
}

/* 响应式设计*/
@media (max-width: 1024px) {
  .search-area {
    max-width: 280px;
  }
  
  .header-content {
    padding: 0 20px;
  }
  
  .main-nav ul {
    gap: 4px;
  }
  
  .main-nav a {
    padding: 8px 12px;
    font-size: 14px;
  }
}

@media (max-width: 991px) {
  .main-nav li {
    margin-right: 0;
  }
  
  .write-article-btn {
    font-size: 14px !important;
    padding: 6px 12px;
  }
  
  .user-actions {
    gap: 4px;
  }
}

@media (max-width: 768px) {
  .main-nav,
  .user-actions {
    display: none;
  }

  .mobile-menu-btn,
  .mobile-menu {
    display: block;
  }

  .search-area {
    max-width: none;
    flex: 1;
    margin: 0 12px;
  }
  
  .header-content {
    padding: 0 16px;
  }
  
  .logo h1 {
    font-size: 22px;
  }
}

@media (max-width: 480px) {
  .header-content {
    padding: 0 12px;
  }

  .logo h1 {
    font-size: 20px;
  }
  
  .search-area {
    margin: 0 8px;
  }
  
  .mobile-menu-content {
    padding: 12px 16px;
  }
  
  .mobile-menu ul {
    padding-left: 0;
  }
  
  .mobile-category-list {
    padding-left: 16px;
  }
}
</style>
