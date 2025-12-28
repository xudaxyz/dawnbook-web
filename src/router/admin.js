// 后台管理路由配置
import { createRouter, createWebHistory } from 'vue-router'
import AdminLayout from '../components/admin/AdminLayout.vue'
import AdminLogin from '../views/admin/Login.vue'
import Dashboard from '../views/admin/Dashboard.vue'
import ArticleManagement from '../views/admin/ArticleManagement.vue'
import ArticleAudit from '../views/admin/ArticleAudit.vue'
import UserManagement from '../views/admin/UserManagement.vue'
import { useAuth } from '../composables/useAuth'

// 后台路由
const adminRoutes = [
  {
    path: '/admin/login',
    name: 'AdminLogin',
    component: AdminLogin,
    meta: { requiresAuth: false, isAdmin: false }
  },
  {
    path: '/admin',
    name: 'AdminLayout',
    component: AdminLayout,
    redirect: '/admin/dashboard',
    meta: { requiresAuth: true, isAdmin: true },
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: Dashboard,
        meta: { requiresAuth: true, isAdmin: true }
      },
      {
        path: 'articles',
        name: 'ArticleManagement',
        component: ArticleManagement,
        meta: { requiresAuth: true, isAdmin: true }
      },
      {
        path: 'articles/audit',
        name: 'ArticleAudit',
        component: ArticleAudit,
        meta: { requiresAuth: true, isAdmin: true }
      },
      {
        path: 'users',
        name: 'UserManagement',
        component: UserManagement,
        meta: { requiresAuth: true, isAdmin: true }
      }
    ]
  }
]

// 创建后台路由实例
const adminRouter = createRouter({
  history: createWebHistory(),
  routes: adminRoutes
})

// 后台路由守卫
adminRouter.beforeEach(async (to, from, next) => {
  const { isLoggedIn, checkLoginStatus, userInfo } = useAuth()
  
  // 检查登录状态
  await checkLoginStatus()
  
  // 登录页面直接放行
  if (to.path === '/admin/login') {
    next()
    return
  }
  
  // 检查是否需要登录
  if (to.matched.some(record => record.meta.requiresAuth)) {
    if (!isLoggedIn.value) {
      // 未登录，跳转到登录页面
      next({ path: '/admin/login', query: { redirect: to.fullPath } })
      return
    }
    
    // 检查是否需要管理员权限
    if (to.matched.some(record => record.meta.isAdmin)) {
      // 检查用户角色是否为管理员
      if (userInfo.value && userInfo.value.role === 'ADMIN') {
        next()
        return
      } else {
        // 非管理员，跳转到首页
        next({ path: '/' })
        return
      }
    }
  }
  
  next()
})

export default adminRouter
