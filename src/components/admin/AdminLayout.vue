<template>
  <div class="admin-container">
    <div class="admin-sidebar" :class="{ collapsed: isSidebarCollapsed }">
      <div class="admin-sidebar-header">
        <h2 class="admin-logo">Dawn Admin</h2>
      </div>
      <el-menu
          :default-active="activeMenu"
          class="admin-menu"
          background-color="#304156"
          text-color="#bfcbd9"
          active-text-color="#409eff"
          unique-opened
          router
      >
        <el-menu-item index="/admin/dashboard">
          <font-awesome-icon :icon="['fas', 'chart-pie']"/>
          <span>仪表盘</span>
        </el-menu-item>
        <el-menu-item index="/admin/articles">
          <font-awesome-icon :icon="['fas', 'file-lines']"/>
          <span>文章管理</span>
        </el-menu-item>
        <el-menu-item index="/admin/categories">
          <font-awesome-icon :icon="['fas', 'folder']"/>
          <span>分类管理</span>
        </el-menu-item>
        <el-menu-item index="/admin/tags">
          <font-awesome-icon :icon="['fas', 'tags']"/>
          <span>标签管理</span>
        </el-menu-item>
        <el-menu-item index="/admin/comments">
             <font-awesome-icon :icon="['fas', 'comments']"/>
             <span>评论管理</span>
           </el-menu-item>
           <el-menu-item index="/admin/users">
             <font-awesome-icon :icon="['fas', 'users']"/>
             <span>用户管理</span>
           </el-menu-item>
           <el-menu-item index="/admin/report">
             <font-awesome-icon :icon="['fas', 'flag']"/>
             <span>举报管理</span>
           </el-menu-item>
           <el-menu-item index="/admin/settings">
             <font-awesome-icon :icon="['fas', 'gear']"/>
             <span>系统设置</span>
           </el-menu-item>
      </el-menu>
    </div>
    <div class="admin-main">
      <div class="admin-header">
        <div class="admin-header-left">
          <el-button
              type="text"
              @click="toggleSidebar"
              class="sidebar-toggle"
          >
            <font-awesome-icon :icon="['fas', 'bars']"/>
          </el-button>
        </div>
        <div class="admin-header-right">
          <el-dropdown trigger="click">
            <span class="admin-user-info">
              <font-awesome-icon :icon="['fas', 'user']"/>
              <span>{{ userInfo?.username || '管理员' }}</span>
              <font-awesome-icon class="el-icon--right" :icon="['fas', 'chevron-down']"/>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="handleLogout">
                  <font-awesome-icon :icon="['fas', 'sign-out']"/>
                  退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
      <div class="admin-content">
        <router-view></router-view>
      </div>
    </div>
  </div>
</template>

<script setup>
import {ref, computed} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import {useAuthStore} from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const {userInfo} = authStore

const activeMenu = computed(() => route.path)
const isSidebarCollapsed = ref(false)

const toggleSidebar = () => {
  isSidebarCollapsed.value = !isSidebarCollapsed.value
}

const handleLogout = async () => {
  authStore.adminLogout()
  await router.push('/admin/login')
}
</script>

<style scoped>
.admin-container {
  display: flex;
  height: 100vh;
  overflow: hidden;
  background-color: var(--background-color);
}

.admin-sidebar {
  width: 200px;
  background-color: #304156;
  color: #bfcbd9;
  transition: all 0.3s ease;
}

.admin-sidebar.collapsed {
  width: 60px;
}

.admin-sidebar.collapsed .admin-logo {
  font-size: 16px;
}

.admin-sidebar.collapsed .el-menu-item span {
  display: none;
}

.admin-sidebar.collapsed .el-menu {
  text-align: center;
  width: 100%;
}

.admin-sidebar.collapsed .admin-sidebar-header {
  padding: 20px 0;
}

.admin-sidebar.collapsed .el-menu-item {
  padding: 0 10px !important;
  overflow: hidden;
}

.admin-sidebar.collapsed .fa-solid {
  margin-right: 0;
  font-size: 18px;
  display: inline-block;
  width: 24px;
  height: 24px;
  color: #bfcbd9;
}

.el-menu-item .fa-solid {
  width: 24px;
  display: inline-block;
  text-align: center;
  margin-right: 8px;
  font-size: 16px;
  vertical-align: middle;
}

.el-menu-item {
  display: flex;
  align-items: center;
}

.el-menu-item span {
  flex: 1;
  margin-left: 12px;
}

.admin-sidebar.collapsed .el-menu-item__content {
  justify-content: center;
  padding: 0;
}

.admin-sidebar.collapsed .admin-sidebar-header h2 {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.admin-sidebar-header {
  padding: 20px;
  text-align: center;
  border-bottom: 1px solid #475669;
}

.admin-logo {
  color: #fff;
  margin: 0;
  font-size: 18px;
  font-weight: bold;
}

.admin-menu {
  height: calc(100vh - 60px);
  border-right: none;
}

.admin-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.admin-header {
  height: 60px;
  background-color: #fff;
  border-bottom: 1px solid #e4e7ed;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08);
}

.admin-header-left {
  display: flex;
  align-items: center;
}

.sidebar-toggle {
  margin-right: 20px;
  color: #606266;
}

.admin-header-right {
  display: flex;
  align-items: center;
}

.admin-user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  color: #606266;
}

.admin-user-info span {
  margin-left: 5px;
  font-size: 14px;
}

.admin-content {
  flex: 1;
  padding: 20px 20px;
  overflow-y: auto;
  background-color: #f0f2f5;
  box-sizing: border-box;
}
</style>
