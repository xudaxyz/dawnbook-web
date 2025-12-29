import { defineStore } from 'pinia'
import { ElMessage } from 'element-plus'
import { authApi } from '../api/services/front/auth'
import { userApi } from '../api/services/front/user'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    isLoggedIn: false, // 用户登录状态
    userInfo: null, // 当前登录用户信息
    tokenCheckInterval: null // token检查定时器
  }),

  actions: {
    // 自动登录 - 使用localStorage中的refreshToken获取新的accessToken
    async autoLogin() {
      const refreshToken = localStorage.getItem('refreshToken')
      if (!refreshToken) return false
      
      try {
        // 调用后端刷新token
        const refreshResponse = await authApi.refreshToken()
        if (refreshResponse.code === 200) {
          // 刷新成功, 获取新的accessToken
          const newAccessToken = refreshResponse.data.accessToken
          
          // 存储新的accessToken
          sessionStorage.setItem('accessToken', newAccessToken)
          
          // 获取最新的用户信息
          const userInfoResponse = await userApi.getCurrentUserInfo()
          if (userInfoResponse.code === 200 && userInfoResponse.data) {
            // 存储最新的用户信息
            sessionStorage.setItem('userInfo', JSON.stringify(userInfoResponse.data))
            
            // 更新登录状态
            this.userInfo = userInfoResponse.data
            this.isLoggedIn = true
            
            return true
          } else {
            // 获取用户信息失败, 清除localStorage中的refreshToken
            localStorage.removeItem('refreshToken')
            return false
          }
        } else {
          // 刷新失败, 清除localStorage中的refreshToken
          localStorage.removeItem('refreshToken')
          return false
        }
      } catch (error) {
        console.error('自动登录失败:', error)
        // 清除可能无效的refreshToken
        localStorage.removeItem('refreshToken')
        return false
      }
    },

    // 检查用户登录状态
    async checkLoginStatus() {
      const accessToken = sessionStorage.getItem('accessToken')
      // 同时检查localStorage和sessionStorage中的refreshToken
      const refreshToken = localStorage.getItem('refreshToken') || sessionStorage.getItem('refreshToken')
      const userInfoStr = sessionStorage.getItem('userInfo')
      
      // 如果sessionStorage中有完整的登录信息, 先恢复基本登录状态, 然后获取最新用户信息
      if (accessToken && refreshToken) {
        try {
          // 先恢复基本登录状态
          if (userInfoStr) {
            const parsedUserInfo = JSON.parse(userInfoStr)
            if (parsedUserInfo && parsedUserInfo.id) {
              this.userInfo = parsedUserInfo
              this.isLoggedIn = true
            }
          }
          
          // 获取最新的用户信息
          const userInfoResponse = await userApi.getCurrentUserInfo()
          if (userInfoResponse.code === 200 && userInfoResponse.data) {
            // 更新用户信息
            sessionStorage.setItem('userInfo', JSON.stringify(userInfoResponse.data))
            this.userInfo = userInfoResponse.data
            this.isLoggedIn = true
          } else {
            // 获取用户信息失败, 清除登录状态
            this.isLoggedIn = false
            this.userInfo = null
            // 清除本地存储
            localStorage.removeItem('refreshToken')
            sessionStorage.removeItem('accessToken')
            sessionStorage.removeItem('userInfo')
            sessionStorage.removeItem('refreshToken')
          }
        } catch (e) {
          console.error('检查登录状态失败:', e)
          // 清除登录状态
          this.isLoggedIn = false
          this.userInfo = null
          // 清除本地存储
          localStorage.removeItem('refreshToken')
          sessionStorage.removeItem('accessToken')
          sessionStorage.removeItem('userInfo')
          sessionStorage.removeItem('refreshToken')
        }
        return this.isLoggedIn
      } 
      // 如果sessionStorage中没有accessToken, 但localStorage中有refreshToken, 尝试自动登录
      else if (!accessToken && localStorage.getItem('refreshToken')) {
        return await this.autoLogin()
      } 
      // 其他情况视为未登录
      else {
        this.isLoggedIn = false
        this.userInfo = null
        return false
      }
    },
    
    // 处理用户登录
    login(accessToken, refreshToken, userData, rememberMe = false) {
      // AccessToken总是存储在sessionStorage中, 仅在当前会话有效
      sessionStorage.setItem('accessToken', accessToken)
      
      // RefreshToken根据是否记住登录状态选择存储位置
      if (rememberMe) {
        localStorage.setItem('refreshToken', refreshToken)
      } else {
        // 不记住登录时, RefreshToken也存储在sessionStorage中
        sessionStorage.setItem('refreshToken', refreshToken)
      }
      
      // 用户信息存储在sessionStorage中
      sessionStorage.setItem('userInfo', JSON.stringify(userData))
      
      // 更新登录状态
      this.isLoggedIn = true
      this.userInfo = userData
    },
    
    // 处理用户登出
    logout() {
      // 清除本地存储的RefreshToken
      localStorage.removeItem('refreshToken')
      
      // 清除sessionStorage的AccessToken和用户信息
      sessionStorage.removeItem('accessToken')
      sessionStorage.removeItem('userInfo')
      sessionStorage.removeItem('refreshToken')
      
      // 更新登录状态
      this.isLoggedIn = false
      this.userInfo = null
      
      // 跳转到首页
      // 注意：这里不能直接使用router.push, 因为store不应该依赖router
      // 应该在组件中处理跳转
    },
    
    // 解析JWT token, 获取过期时间
    parseTokenExpiry(token) {
      if (!token) return null
      
      try {
        // 解析token的payload部分
        const payload = JSON.parse(atob(token.split('.')[1]))
        return payload.exp * 1000 // 转换为毫秒
      } catch (error) {
        return null
      }
    },

    // 静默刷新AccessToken
    async silentRefreshToken() {
      try {
        const refreshResponse = await authApi.refreshToken()
        
        if (refreshResponse.code === 200) {
          // 刷新成功, 获取新的accessToken
          const newAccessToken = refreshResponse.data.accessToken
          
          // 存储新的accessToken到sessionStorage
          sessionStorage.setItem('accessToken', newAccessToken)
          
          // 获取最新的用户信息
          const userInfoResponse = await userApi.getCurrentUserInfo()
          if (userInfoResponse.code === 200 && userInfoResponse.data) {
            // 更新用户信息
            sessionStorage.setItem('userInfo', JSON.stringify(userInfoResponse.data))
            this.userInfo = userInfoResponse.data
          }
          
          return newAccessToken
        } else {
          // 刷新失败, 触发登出
          this.logout()
          return null
        }
      } catch (error) {
        console.error('静默刷新token失败:', error)
        // 刷新失败, 触发登出
        this.logout()
        return null
      }
    },

    // 检查并执行token静默刷新
    checkAndRefreshToken() {
      const accessToken = sessionStorage.getItem('accessToken')
      if (!accessToken) return
      
      const expiryTime = this.parseTokenExpiry(accessToken)
      if (!expiryTime) return
      
      const now = Date.now()
      const timeUntilExpiry = expiryTime - now
      
      // 如果剩余时间不足5分钟(300000毫秒), 则刷新token
      if (timeUntilExpiry < 300000 && timeUntilExpiry > 0) {
        this.silentRefreshToken().then(_r => ('/'))
      }
    },

    // 确保用户已登录, 未登录则提示用户登录
    ensureLoggedIn() {
      if (!this.isLoggedIn) {
        ElMessage.warning('请先登录后再进行操作')
        return false
      }
      
      return true
    },
    
    // 初始化认证状态
    init() {
      // 检查登录状态
      this.checkLoginStatus()
      
      // 启动定时器, 每60秒检查一次token有效期
      if (!this.tokenCheckInterval) {
        this.tokenCheckInterval = setInterval(() => {
          this.checkAndRefreshToken()
        }, 60000)
        
        // 在应用卸载时清除定时器
        window.addEventListener('beforeunload', () => {
          this.clearTokenCheckInterval()
        })
      }
    },
    
    // 清除token检查定时器
    clearTokenCheckInterval() {
      if (this.tokenCheckInterval) {
        clearInterval(this.tokenCheckInterval)
        this.tokenCheckInterval = null
      }
    }
  }
})
