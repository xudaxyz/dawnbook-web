import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { authApi } from '../api/all.js'
import { userApi } from '../api/services/front/user.js'

// 创建全局状态单例
const globalState = {
  isLoggedIn: ref(false), // 用户登录状态
  userInfo: ref(null) // 当前登录用户信息
}

// 登录状态管理的composable函数
export function useAuth() {
  const router = useRouter()
  const { isLoggedIn, userInfo } = globalState
  
  // 自动登录 - 使用localStorage中的refreshToken获取新的accessToken
  const autoLogin = async () => {
    const refreshToken = localStorage.getItem('refreshToken')
    if (!refreshToken) return false
    
    try {
      // 调用后端刷新token
      const refreshResponse = await authApi.refreshToken()
      if (refreshResponse.code === 200) {
        // 刷新成功，获取新的accessToken
        const newAccessToken = refreshResponse.data.accessToken
        
        // 存储新的accessToken
        sessionStorage.setItem('accessToken', newAccessToken)
        
        // 获取最新的用户信息
        const userInfoResponse = await userApi.getCurrentUserInfo()
        if (userInfoResponse.code === 200 && userInfoResponse.data) {
          // 存储最新的用户信息
          sessionStorage.setItem('userInfo', JSON.stringify(userInfoResponse.data))
          
          // 更新登录状态
          userInfo.value = userInfoResponse.data
          isLoggedIn.value = true
          
          return true
        } else {
          // 获取用户信息失败，清除localStorage中的refreshToken
          localStorage.removeItem('refreshToken')
          return false
        }
      } else {
        // 刷新失败，清除localStorage中的refreshToken
        localStorage.removeItem('refreshToken')
        return false
      }
    } catch (error) {
      console.error('自动登录失败:', error)
      // 清除可能无效的refreshToken
      localStorage.removeItem('refreshToken')
      return false
    }
  }

  // 检查用户登录状态
  const checkLoginStatus = async () => {
    const accessToken = sessionStorage.getItem('accessToken')
    // 同时检查localStorage和sessionStorage中的refreshToken
    const refreshToken = localStorage.getItem('refreshToken') || sessionStorage.getItem('refreshToken')
    const userInfoStr = sessionStorage.getItem('userInfo')
    
    // 如果sessionStorage中有完整的登录信息，先恢复基本登录状态，然后获取最新用户信息
    if (accessToken && refreshToken) {
      try {
        // 先恢复基本登录状态
        if (userInfoStr) {
          const parsedUserInfo = JSON.parse(userInfoStr)
          if (parsedUserInfo && parsedUserInfo.id) {
            userInfo.value = parsedUserInfo
            isLoggedIn.value = true
          }
        }
        
        // 获取最新的用户信息
        const userInfoResponse = await userApi.getCurrentUserInfo()
        if (userInfoResponse.code === 200 && userInfoResponse.data) {
          // 更新用户信息
          sessionStorage.setItem('userInfo', JSON.stringify(userInfoResponse.data))
          userInfo.value = userInfoResponse.data
          isLoggedIn.value = true
        } else {
          // 获取用户信息失败，清除登录状态
          isLoggedIn.value = false
          userInfo.value = null
          // 清除本地存储
          localStorage.removeItem('refreshToken')
          sessionStorage.removeItem('accessToken')
          sessionStorage.removeItem('userInfo')
          sessionStorage.removeItem('refreshToken')
        }
      } catch (e) {
        console.error('检查登录状态失败:', e)
        // 清除登录状态
        isLoggedIn.value = false
        userInfo.value = null
        // 清除本地存储
        localStorage.removeItem('refreshToken')
        sessionStorage.removeItem('accessToken')
        sessionStorage.removeItem('userInfo')
        sessionStorage.removeItem('refreshToken')
      }
      return isLoggedIn.value
    } 
    // 如果sessionStorage中没有accessToken，但localStorage中有refreshToken，尝试自动登录
    else if (!accessToken && localStorage.getItem('refreshToken')) {
      return await autoLogin()
    } 
    // 其他情况视为未登录
    else {
      isLoggedIn.value = false
      userInfo.value = null
      return false
    }
  }
  
  // 处理用户登录
  const login = (accessToken, refreshToken, userData, rememberMe = false) => {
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
    isLoggedIn.value = true
    userInfo.value = userData
  }
  
  // 处理用户登出
  const logout = () => {
    // 清除本地存储的RefreshToken
    localStorage.removeItem('refreshToken')
    
    // 清除sessionStorage的AccessToken和用户信息
    sessionStorage.removeItem('accessToken')
    sessionStorage.removeItem('userInfo')
    sessionStorage.removeItem('refreshToken')
    
    // 更新登录状态
    isLoggedIn.value = false
    userInfo.value = null
    
    // 跳转到首页
    router.push('/').then(r => ('/'))
  }
  
  // 解析JWT token, 获取过期时间
  const parseTokenExpiry = (token) => {
    if (!token) return null
    
    try {
      // 解析token的payload部分
      const payload = JSON.parse(atob(token.split('.')[1]))
      return payload.exp * 1000 // 转换为毫秒
    } catch (error) {

      return null
    }
  }

  // 静默刷新AccessToken
  const silentRefreshToken = async () => {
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
          userInfo.value = userInfoResponse.data
        }
        
        return newAccessToken
      } else {
        // 刷新失败, 触发登出
        logout()
        return null
      }
    } catch (error) {
      console.error('静默刷新token失败:', error)
      // 刷新失败, 触发登出
      logout()
      return null
    }
  }

  // 检查并执行token静默刷新
  const checkAndRefreshToken = () => {
    const accessToken = sessionStorage.getItem('accessToken')
    if (!accessToken) return
    
    const expiryTime = parseTokenExpiry(accessToken)
    if (!expiryTime) return
    
    const now = Date.now()
    const timeUntilExpiry = expiryTime - now
    
    // 如果剩余时间不足5分钟（300000毫秒）, 则刷新token
    if (timeUntilExpiry < 300000 && timeUntilExpiry > 0) {
      silentRefreshToken().then(r => ('/'))
    }
  }

  // 确保用户已登录, 未登录则提示用户登录
  const ensureLoggedIn = () => {
    if (!isLoggedIn.value) {
      ElMessage.warning('请先登录后再进行操作')
      return false
    }
    
    return true
  }
  
  // 添加定时器, 每60秒检查一次token有效期
  let tokenCheckInterval = null
  
  // 组件挂载时自动检查登录状态并启动定时器
  onMounted(async () => {
    await checkLoginStatus()
    
    // 启动定时器, 每60秒检查一次token有效期
    tokenCheckInterval = setInterval(checkAndRefreshToken, 60000)
  })
  
  // 组件卸载时清除定时器
  onUnmounted(() => {
    if (tokenCheckInterval) {
      clearInterval(tokenCheckInterval)
    }
  })
  
  return {
    isLoggedIn,
    userInfo,
    checkLoginStatus,
    login,
    logout,
    ensureLoggedIn,
    silentRefreshToken
  }
}
