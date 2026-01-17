import {createRouter, createWebHistory} from 'vue-router'
import {ElMessage} from 'element-plus'

// 导入权限验证相关
import { useAuthStore } from '../stores/auth'

// 路由配置
const routes = [
    {
        path: '/',
        redirect: '/index?type=recommend' // 默认重定向到推荐页面
    },
    {
        path: '/index',
        name: 'Home',
        component: () => import('../views/front/Home.vue'),
        meta: {
            title: '首页 - Dawn Web博客论坛',
            requiresAuth: false // 不需要登录
        }
    },
    {
        path: '/login',
        name: 'Login',
        component: () => import('../views/front/Login.vue'),
        meta: {
            title: '登录 - Dawn Web博客论坛',
            requiresAuth: false // 不需要登录
        }
    },
    {
        path: '/register',
        name: 'Register',
        component: () => import('../views/front/Register.vue'),
        meta: {
            title: '注册 - Dawn Web博客论坛',
            requiresAuth: false // 不需要登录
        }
    },
    {
        path: '/forgot-password',
        name: 'ForgotPassword',
        component: () => import('../views/front/ForgotPassword.vue'),
        meta: {
            title: '忘记密码 - Dawn Web博客论坛',
            requiresAuth: false // 不需要登录
        }
    },
    {
        path: '/profile',
        name: 'Profile',
        component: () => import('../views/front/Profile.vue'),
        meta: {
            title: '个人中心 - Dawn Web博客论坛',
            requiresAuth: true // 需要登录
        }
    },
    {
        path: '/profile/edit',
        name: 'ProfileEdit',
        component: () => import('../views/front/ProfileEdit.vue'),
        meta: {
            title: '编辑个人资料 - Dawn Web博客论坛',
            requiresAuth: true // 需要登录
        }
    },
    {
        path: '/MyArticles',
        name: 'MyArticles',
        component: () => import('../views/front/MyArticles.vue'),
        meta: {
            title: '我的文章 - Dawn Web博客论坛',
            requiresAuth: true // 需要登录
        }
    },
    {
        path: '/write-article',
        name: 'WriteArticle',
        component: () => import('../views/front/WriteArticle.vue'),
        meta: {
            title: '写文章 - Dawn Web博客论坛',
            requiresAuth: true // 需要登录
        }
    },
    {
        path: '/hot-articles',
        name: 'HotArticles',
        component: () => import('../views/front/HotArticles.vue'),
        meta: {
            title: '热门文章排行榜 - Dawn Web博客论坛',
            requiresAuth: false // 不需要登录
        }
    },
    {
        path: '/article/:id',
        name: 'ArticleDetail',
        component: () => import('../views/front/ArticleDetail.vue'),
        meta: {
            title: '文章详情 - Dawn Web博客论坛',
            requiresAuth: false // 不需要登录
        }
    },
    {
        path: '/article/:id/comments',
        name: 'CommentDetail',
        component: () => import('../views/front/CommentDetail.vue'),
        meta: {
            title: '文章评论 - Dawn Web博客论坛',
            requiresAuth: false // 不需要登录
        }
    },
    {
        path: '/article/edit',
        name: 'EditArticle',
        component: () => import('../views/front/WriteArticle.vue'),
        meta: {
            title: '编辑文章 - Dawn Web博客论坛',
            requiresAuth: true // 需要登录
        }
    },
    {
        path: '/article/preview/:id',
        name: 'PreviewArticle',
        component: () => import('../views/front/ArticleDetail.vue'),
        meta: {
            title: '预览文章 - Dawn Web博客论坛',
            requiresAuth: false // 不需要登录
        }
    },
    {
        path: '/notifications',
        name: 'Notifications',
        component: () => import('../views/front/Notifications.vue'),
        meta: {
            title: '通知中心 - Dawn Web博客论坛',
            requiresAuth: true // 需要登录
        }
    },
    {
        path: '/user/:id',
        name: 'FrontUserDetail',
        component: () => import('../views/front/UserDetail.vue'),
        meta: {
            title: '用户详情 - Dawn Web博客论坛',
            requiresAuth: false // 不需要登录
        }
    },
    {
        path: '/article-stats',
        name: 'ArticleStats',
        component: () => import('../views/front/ArticleStats.vue'),
        meta: {
            title: '文章统计 - Dawn Web博客论坛',
            requiresAuth: true // 需要登录
        }
    },
    // 后台管理路由
    {
        path: '/admin/login',
        name: 'AdminLogin',
        component: () => import('../views/admin/Login.vue'),
        meta: {requiresAuth: false, isAdmin: false, title: '管理员登录 - Dawn Web博客论坛'}
    },
    {
        path: '/admin',
        name: 'AdminLayout',
        component: () => import('../components/admin/AdminLayout.vue'),
        redirect: '/admin/dashboard',
        meta: {requiresAuth: true, isAdmin: true, title: '后台管理 - Dawn Web博客论坛'},
        children: [
            {
                path: 'dashboard',
                name: 'Dashboard',
                component: () => import('../views/admin/Dashboard.vue'),
                meta: {requiresAuth: true, isAdmin: true, title: '仪表盘 - Dawn Web博客论坛'}
            },
            {
                path: 'articles',
                name: 'ArticleManagement',
                component: () => import('../views/admin/ArticleManagement.vue'),
                meta: {requiresAuth: true, isAdmin: true, title: '文章管理 - Dawn Web博客论坛'}
            },

            {
                path: 'categories',
                name: 'CategoryManagement',
                component: () => import('../views/admin/CategoryManagement.vue'),
                meta: {requiresAuth: true, isAdmin: true, title: '分类管理 - Dawn Web博客论坛'}
            },
            {
                path: 'tags',
                name: 'TagManagement',
                component: () => import('../views/admin/TagManagement.vue'),
                meta: {requiresAuth: true, isAdmin: true, title: '标签管理 - Dawn Web博客论坛'}
            },
            {
                path: 'comments',
                name: 'CommentManagement',
                component: () => import('../views/admin/CommentManagement.vue'),
                meta: {requiresAuth: true, isAdmin: true, title: '评论管理 - Dawn Web博客论坛'}
            },
            {
                path: 'users',
                name: 'UserManagement',
                component: () => import('../views/admin/UserManagement.vue'),
                meta: {requiresAuth: true, isAdmin: true, title: '用户管理 - Dawn Web博客论坛'}
            },
            {
                path: 'users/:id/detail',
                name: 'UserDetail',
                component: () => import('../views/admin/UserDetail.vue'),
                meta: {requiresAuth: true, isAdmin: true, title: '用户详情 - Dawn Web博客论坛'}
            },
            {
                path: 'users/:id/edit',
                name: 'UserEdit',
                component: () => import('../views/admin/UserEdit.vue'),
                meta: {requiresAuth: true, isAdmin: true, title: '编辑用户 - Dawn Web博客论坛'}
            },
            {
               path: 'settings',
               name: 'SystemSettings',
               component: () => import('../views/admin/SystemSettings.vue'),
               meta: {requiresAuth: true, isAdmin: true, title: '系统设置 - Dawn Web博客论坛'}
           },
           {
               path: 'report',
               name: 'ReportManagement',
               component: () => import('../views/admin/ReportManagement.vue'),
               meta: {requiresAuth: true, isAdmin: true, title: '文章举报管理 - Dawn Web博客论坛'}
           }
        ]
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes,
    // 配置滚动行为,确保页面切换时滚动到顶部
    scrollBehavior(to, from, savedPosition) {
        // 如果有保存的位置(如浏览器前进后退),则恢复到该位置
        if (savedPosition) {
            return savedPosition
        } else {
            // 否则滚动到页面顶部
            return { top: 0 }
        }
    }
})

// 路由前置守卫, 设置页面标题和权限控制
router.beforeEach(async (to, from, next) => {
    if (to.meta.title) {
        document.title = to.meta.title
    }

    // 登录页面直接放行
    if (to.path === '/admin/login') {
        next()
        return
    }

    // 权限控制
    const authStore = useAuthStore()

    // 检查登录状态
    await authStore.checkLoginStatus('user')
    await authStore.checkLoginStatus('admin')

    if (to.meta.requiresAuth) {
        if (to.meta.isAdmin) {
            // 后台页面需要管理员登录
            if (!authStore.isAdminLoggedIn) {
                ElMessage.warning('请先登录')
                next({path: '/admin/login', query: {redirect: to.fullPath}})
                return
            }
            
            // 检查用户角色是否为管理员
            if (!authStore.adminUserInfo || authStore.adminUserInfo.role !== 0) {
                ElMessage.error('您没有管理员权限, 请使用管理员账号登录')
                next({path: '/admin/login', query: {redirect: to.fullPath}})
                return
            }
        } else {
            // 前台页面需要用户登录
            if (!authStore.isLoggedIn) {
                ElMessage.warning('请先登录')
                next({name: 'Login', query: {redirect: to.fullPath}})
                return
            }
        }
    }

    next()
})

export default router