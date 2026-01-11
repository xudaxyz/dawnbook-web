import {defineStore} from 'pinia'
import {ElMessage} from 'element-plus'
// 合并前后台和通用认证API
import {authApi as frontAuthApi} from '../api/services/front/auth'
import {authApi as commonAuthApi} from '../api/services/common/auth'
import {userApi} from '../api/services/front/user'

// 合并所有认证API
const authApi = {
  ...frontAuthApi,
  ...commonAuthApi
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    isLoggedIn: false, // 用户登录状态
    userInfo: null, // 当前登录用户信息
    tokenCheckInterval: null // token检查定时器
  }),

  actions: {
    async autoLogin() {
      const refreshToken = localStorage.getItem('refreshToken') || sessionStorage.getItem('refreshToken')
      if (!refreshToken) return false
      
      try {
        // 调用后端刷新token
        const refreshResponse = await authApi.refreshToken()
        if (refreshResponse.code === 200) {
          const newAccessToken = refreshResponse.data.accessToken
          
          sessionStorage.setItem('accessToken', newAccessToken)
          
          // 获取最新的用户信息
          const userInfoResponse = await userApi.getCurrentUserInfo()
          if (userInfoResponse.code === 200 && userInfoResponse.data) {
            sessionStorage.setItem('userInfo', JSON.stringify(userInfoResponse.data))
            if (localStorage.getItem('refreshToken')) {
              localStorage.setItem('userInfo', JSON.stringify(userInfoResponse.data))
            }
            
            // 更新登录状态
            this.userInfo = userInfoResponse.data
            this.isLoggedIn = true
            
            return true
          } else {
            console.error('获取用户信息失败:', userInfoResponse.message)
            return false
          }
        } else {
          console.error('刷新token失败:', refreshResponse.message || 'Unknown error')
          if (refreshResponse.code === 401 || refreshResponse.code === 1004) {
            this.clearLoginInfo()
          }
          return false
        }
      } catch (error) {
        console.error('自动登录失败:', error)
        return false
      }
    },

    // 检查用户登录状态
    async checkLoginStatus() {
      const lastActiveTimeStr = localStorage.getItem('lastActiveTime')
      const now = Date.now()
      const thirtyDaysInMs = 30 * 24 * 60 * 60 * 1000
      
      if (lastActiveTimeStr) {
        const lastActiveTime = parseInt(lastActiveTimeStr)
        if (now - lastActiveTime > thirtyDaysInMs) {
          console.log('长期未访问, 清除登录信息')
          this.clearLoginInfo()
          this.isLoggedIn = false
          this.userInfo = null
          return false
        }
      }
      
      // 2. 获取存储的认证信息
      const accessToken = sessionStorage.getItem('accessToken')
      const refreshToken = localStorage.getItem('refreshToken') || sessionStorage.getItem('refreshToken')
      const userInfoStr = sessionStorage.getItem('userInfo') || localStorage.getItem('userInfo')
      
      if (refreshToken) {
        // 更新最后活动时间
        if (localStorage.getItem('refreshToken')) {
          localStorage.setItem('lastActiveTime', now.toString())
        }
        
        if (userInfoStr) {
          try {
            const parsedUserInfo = JSON.parse(userInfoStr)
            if (parsedUserInfo && parsedUserInfo.id) {
              this.userInfo = parsedUserInfo
              this.isLoggedIn = true
            }
          } catch (e) {
            console.error('解析用户信息失败:', e)
          }
        }
        
        if (!accessToken) {
          return await this.autoLogin()
        }
        
        // 只有在用户信息不存在或为空时才获取最新用户信息
        if (!this.userInfo || !this.userInfo.id) {
          this.fetchLatestUserInfo().catch(e => {
            console.error('获取最新用户信息失败:', e)
          })
        }
        
        return this.isLoggedIn
      } 
      else {
        this.isLoggedIn = false
        this.userInfo = null
        return false
      }
    },
    
    async fetchLatestUserInfo() {
      try {
        const userInfoResponse = await userApi.getCurrentUserInfo()
        if (userInfoResponse.code === 200 && userInfoResponse.data) {
          sessionStorage.setItem('userInfo', JSON.stringify(userInfoResponse.data))
          if (localStorage.getItem('refreshToken')) {
            localStorage.setItem('userInfo', JSON.stringify(userInfoResponse.data))
          }
          this.userInfo = userInfoResponse.data
          this.isLoggedIn = true
        } else {
          const loginSuccess = await this.autoLogin()
          if (!loginSuccess) {
            this.isLoggedIn = false
            this.userInfo = null
          }
        }
      } catch (e) {
        console.error('获取最新用户信息失败:', e)
        // 捕获错误后尝试自动登录
        try {
          const loginSuccess = await this.autoLogin()
          if (!loginSuccess) {
            this.isLoggedIn = false
            this.userInfo = null
          }
        } catch (loginError) {
          console.error('自动登录失败:', loginError)
          this.isLoggedIn = false
          this.userInfo = null
        }
      }
    },
    
    // 处理用户登录
    login(accessToken, refreshToken, userData, rememberMe = false) {
      sessionStorage.setItem('accessToken', accessToken)
      
      if (rememberMe) {
        localStorage.setItem('refreshToken', refreshToken)
        localStorage.setItem('userInfo', JSON.stringify(userData))
        localStorage.setItem('lastActiveTime', Date.now().toString())
      } else {
        sessionStorage.setItem('refreshToken', refreshToken)
      }
      
      sessionStorage.setItem('userInfo', JSON.stringify(userData))
      
      this.isLoggedIn = true
      this.userInfo = userData
    },
    
    // 统一清除登录信息
    clearLoginInfo() {
      localStorage.removeItem('refreshToken')
      localStorage.removeItem('userInfo')
      localStorage.removeItem('lastActiveTime')
      
      sessionStorage.removeItem('accessToken')
      sessionStorage.removeItem('userInfo')
      sessionStorage.removeItem('refreshToken')
    },

    // 处理用户登出
    logout() {
      this.clearLoginInfo()
      
      this.isLoggedIn = false
      this.userInfo = null
      
    },
    
    parseTokenExpiry(token) {
      if (!token) return null
      
      try {
        const payload = JSON.parse(atob(token.split('.')[1]))
        return payload.exp * 1000 // 转换为毫秒
      } catch (error) {
        return null
      }
    },

    async silentRefreshToken() {
      try {
        const refreshResponse = await authApi.refreshToken()
        
        if (refreshResponse.code === 200) {
          const newAccessToken = refreshResponse.data.accessToken
          
          sessionStorage.setItem('accessToken', newAccessToken)
          
          const userInfoResponse = await userApi.getCurrentUserInfo()
          if (userInfoResponse.code === 200 && userInfoResponse.data) {
            sessionStorage.setItem('userInfo', JSON.stringify(userInfoResponse.data))
            this.userInfo = userInfoResponse.data
          }
          
          return newAccessToken
        } else {
          this.logout()
          return null
        }
      } catch (error) {
        console.error('静默刷新token失败:', error)
        this.logout()
        return null
      }
    },

    checkAndRefreshToken() {
      const accessToken = sessionStorage.getItem('accessToken')
      if (!accessToken) return
      
      const expiryTime = this.parseTokenExpiry(accessToken)
      if (!expiryTime) return
      
      const now = Date.now()
      const timeUntilExpiry = expiryTime - now
      
      if (timeUntilExpiry < 300000 && timeUntilExpiry > 0) {
        this.silentRefreshToken().then(_r => ('/'))
      }
    },

    ensureLoggedIn() {
      if (!this.isLoggedIn) {
        ElMessage.warning('请先登录后再进行操作')
        return false
      }
      
      return true
    },
    
    init() {
      this.checkLoginStatus()
      
      if (!this.tokenCheckInterval) {
        this.tokenCheckInterval = setInterval(() => {
          this.checkAndRefreshToken()
        }, 60000)
        
        window.addEventListener('beforeunload', () => {
          this.clearTokenCheckInterval()
        })
      }
      
      this.setupLocalStorageListener()
      
      this.setupUserActivityListener()
    },
    
    // 设置localStorage事件监听
    setupLocalStorageListener() {
      // 监听localStorage变化
      window.addEventListener('storage', (event) => {
        // 只处理同源的localStorage变化
        if (event.storageArea !== localStorage) return
        
        const { key, newValue, oldValue } = event
        
        // 处理登录相关键的变化
        if (['refreshToken', 'userInfo', 'lastActiveTime'].includes(key)) {
          if (key === 'refreshToken' && newValue === null) {
            this.logout()
          }
          else if (key === 'userInfo' && newValue) {
            try {
                this.userInfo = JSON.parse(newValue)
              this.isLoggedIn = true
            } catch (e) {
              console.error('解析用户信息失败:', e)
            }
          }
          else if (key === 'userInfo' && newValue === null) {
            this.logout()
          }
          // 其他情况, 重新检查登录状态
          else {
            this.checkLoginStatus()
          }
        }
      })
    },
    
    // 更新用户最后活动时间
    updateLastActiveTime() {
      // 只有记住登录状态的用户才更新最后活动时间
      if (localStorage.getItem('refreshToken')) {
        const now = Date.now().toString()
        localStorage.setItem('lastActiveTime', now)
      }
    },
    
    // 设置用户活动监听
    setupUserActivityListener() {
      // 监听用户活动事件
      const activityEvents = [
        'click', 'mousemove', 'keydown', 'scroll', 'touchstart',
        'visibilitychange', 'focus', 'blur'
      ]
      
      // 防抖处理, 避免频繁更新
      let activityTimeout
      const handleActivity = () => {
        clearTimeout(activityTimeout)
        activityTimeout = setTimeout(() => {
          this.updateLastActiveTime()
        }, 30000) // 30秒更新一次
      }
      
      // 添加事件监听
      activityEvents.forEach(event => {
        window.addEventListener(event, handleActivity, { passive: true })
      })
      
      // 在应用卸载时清除事件监听
      window.addEventListener('beforeunload', () => {
        activityEvents.forEach(event => {
          window.removeEventListener(event, handleActivity)
        })
        clearTimeout(activityTimeout)
      })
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
