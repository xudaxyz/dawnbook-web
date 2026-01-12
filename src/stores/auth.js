import {defineStore} from 'pinia'
import {ElMessage} from 'element-plus'
import {authApi} from '../api/services/common/auth'
import {userApi} from '../api/services/front/user'

// 配置常量
const CONFIG = {
    TOKEN_REFRESH_THRESHOLD: 300000, // Token刷新阈值 (5分钟)
    TOKEN_CHECK_INTERVAL: 60000,     // Token检查间隔 (1分钟)
    ACTIVITY_UPDATE_INTERVAL: 30000,  // 活动时间更新间隔 (30秒)
    INACTIVE_DAYS_THRESHOLD: 30,      // 非活动天数阈值 (30天)
    INACTIVE_MS_THRESHOLD: 30 * 24 * 60 * 60 * 1000 // 非活动时间阈值 (毫秒)
}

// 存储键名常量
const STORAGE_KEYS = {
    // 前台用户
    USER: {
        ACCESS_TOKEN: 'accessToken',
        REFRESH_TOKEN: 'refreshToken',
        USER_INFO: 'userInfo',
        LAST_ACTIVE_TIME: 'lastActiveTime'
    },
    // 后台管理员
    ADMIN: {
        ACCESS_TOKEN: 'adminAccessToken',
        REFRESH_TOKEN: 'adminRefreshToken',
        USER_INFO: 'adminUserInfo',
        LAST_ACTIVE_TIME: 'adminLastActiveTime'
    }
}

// 登录类型
const LOGIN_TYPES = {
    USER: 'user',
    ADMIN: 'admin'
}

export const useAuthStore = defineStore('auth', {
    state: () => ({
        // 前台用户状态
        isLoggedIn: false, // 用户登录状态
        userInfo: null, // 当前登录用户信息
        // 后台管理员状态
        isAdminLoggedIn: false, // 管理员登录状态
        adminUserInfo: null, // 当前登录管理员信息
        // 定时器
        tokenCheckInterval: null, // token检查定时器
        adminTokenCheckInterval: null // 管理员token检查定时器
    }),

    getters: {
        /**
         * 获取当前用户信息(用户或管理员)
         */
        currentUserInfo: (state) => {
            return state.adminUserInfo || state.userInfo
        },

        /**
         * 检查是否有任何登录状态
         */
        hasAnyLogin: (state) => {
            return state.isLoggedIn || state.isAdminLoggedIn
        }
    },

    actions: {
        // ==================== 用户登录相关方法 ====================

        /**
         * 用户自动登录
         * @returns {Promise<boolean>} - 登录是否成功
         */
        async userAutoLogin() {
            return await this.autoLogin(LOGIN_TYPES.USER)
        },

        /**
         * 检查用户登录状态
         * @returns {Promise<boolean>} - 是否登录
         */
        async checkUserLoginStatus() {
            return await this.checkLoginStatus(LOGIN_TYPES.USER)
        },

        /**
         * 获取最新用户信息
         * @returns {Promise<void>}
         */
        async fetchLatestUserInfo() {
            await this.fetchUserInfoByType(LOGIN_TYPES.USER)
        },

        /**
         * 用户登录
         * @param {string} accessToken - 访问令牌
         * @param {string} refreshToken - 刷新令牌
         * @param {object} userData - 用户数据
         * @param {boolean} rememberMe - 是否记住登录状态
         */
        userLogin(accessToken, refreshToken, userData, rememberMe = false) {
            this.login(accessToken, refreshToken, userData, rememberMe, LOGIN_TYPES.USER)
        },

        /**
         * 用户登出
         */
        userLogout() {
            this.logout(LOGIN_TYPES.USER)
        },

        /**
         * 静默刷新用户token
         * @returns {Promise<string|null>} - 新的访问令牌或null
         */
        async userSilentRefreshToken() {
            return await this.silentRefreshToken(LOGIN_TYPES.USER)
        },

        /**
         * 检查并刷新用户token
         */
        checkAndRefreshUserToken() {
            this.checkAndRefreshToken(LOGIN_TYPES.USER)
        },

        // ==================== 管理员登录相关方法 ====================

        /**
         * 管理员自动登录
         * @returns {Promise<boolean>} - 登录是否成功
         */
        async adminAutoLogin() {
            return await this.autoLogin(LOGIN_TYPES.ADMIN)
        },

        /**
         * 检查管理员登录状态
         * @returns {Promise<boolean>} - 是否登录
         */
        async checkAdminLoginStatus() {
            return await this.checkLoginStatus(LOGIN_TYPES.ADMIN)
        },

        /**
         * 获取最新管理员信息
         * @returns {Promise<void>}
         */
        async fetchLatestAdminInfo() {
            await this.fetchUserInfoByType(LOGIN_TYPES.ADMIN)
        },

        /**
         * 管理员登录
         * @param {string} accessToken - 访问令牌
         * @param {string} refreshToken - 刷新令牌
         * @param {object} userData - 用户数据
         * @param {boolean} rememberMe - 是否记住登录状态
         */
        adminLogin(accessToken, refreshToken, userData, rememberMe = false) {
            this.login(accessToken, refreshToken, userData, rememberMe, LOGIN_TYPES.ADMIN)
        },

        /**
         * 管理员登出
         */
        adminLogout() {
            this.logout(LOGIN_TYPES.ADMIN)
        },

        /**
         * 静默刷新管理员token
         * @returns {Promise<string|null>} - 新的访问令牌或null
         */
        async adminSilentRefreshToken() {
            return await this.silentRefreshToken(LOGIN_TYPES.ADMIN)
        },

        /**
         * 检查并刷新管理员token
         */
        checkAndRefreshAdminToken() {
            this.checkAndRefreshToken(LOGIN_TYPES.ADMIN)
        },

        // ==================== 通用方法 ====================

        /**
         * 通用自动登录方法
         * @param {string} loginType - 登录类型 (user/admin)
         * @returns {Promise<boolean>} - 登录是否成功
         */
        async autoLogin(loginType = LOGIN_TYPES.USER) {
            const keys = STORAGE_KEYS[loginType.toUpperCase()]
            const refreshToken = localStorage.getItem(keys.REFRESH_TOKEN) || sessionStorage.getItem(keys.REFRESH_TOKEN)

            if (!refreshToken) return false

            try {
                // 调用后端刷新token,传入对应登录类型的refreshToken
                const refreshResponse = await authApi.refreshToken(refreshToken)
                if (refreshResponse.code === 200) {
                    const newAccessToken = refreshResponse.data.accessToken

                    // 存储新的accessToken
                    sessionStorage.setItem(keys.ACCESS_TOKEN, newAccessToken)

                    // 获取最新的用户信息
                    const userInfoResponse = await userApi.getCurrentUserInfo()
                    if (userInfoResponse.code === 200 && userInfoResponse.data) {
                        // 存储用户信息
                        sessionStorage.setItem(keys.USER_INFO, JSON.stringify(userInfoResponse.data))
                        if (localStorage.getItem(keys.REFRESH_TOKEN)) {
                            localStorage.setItem(keys.USER_INFO, JSON.stringify(userInfoResponse.data))
                        }

                        // 更新登录状态
                        if (loginType === LOGIN_TYPES.USER) {
                            this.userInfo = userInfoResponse.data
                            this.isLoggedIn = true
                        } else if (loginType === LOGIN_TYPES.ADMIN) {
                            this.adminUserInfo = userInfoResponse.data
                            this.isAdminLoggedIn = true
                        }

                        return true
                    } else {
                        console.error(`获取${loginType === LOGIN_TYPES.USER ? '用户' : '管理员'}信息失败:`, userInfoResponse.message)
                        return false
                    }
                } else {
                    console.error(`刷新${loginType === LOGIN_TYPES.USER ? '用户' : '管理员'}token失败:`, refreshResponse.message || 'Unknown error')
                    if (refreshResponse.code === 401 || refreshResponse.code === 1004) {
                        this.clearLoginInfo(loginType)
                    }
                    return false
                }
            } catch (error) {
                console.error(`自动${loginType === LOGIN_TYPES.USER ? '用户' : '管理员'}登录失败:`, error)
                return false
            }
        },

        /**
         * 通用登录状态检查方法
         * @param {string} loginType - 登录类型 (user/admin)
         * @returns {Promise<boolean>} - 是否登录
         */
        async checkLoginStatus(loginType = LOGIN_TYPES.USER) {
            const keys = STORAGE_KEYS[loginType.toUpperCase()]
            const lastActiveTimeStr = localStorage.getItem(keys.LAST_ACTIVE_TIME)
            const now = Date.now()

            // 检查是否长期未访问
            if (lastActiveTimeStr) {
                const lastActiveTime = parseInt(lastActiveTimeStr)
                if (now - lastActiveTime > CONFIG.INACTIVE_MS_THRESHOLD) {
                    console.log(`长期未访问, 清除${loginType === LOGIN_TYPES.USER ? '用户' : '管理员'}登录信息`)
                    this.clearLoginInfo(loginType)

                    // 重置登录状态
                    if (loginType === LOGIN_TYPES.USER) {
                        this.isLoggedIn = false
                        this.userInfo = null
                    } else {
                        this.isAdminLoggedIn = false
                        this.adminUserInfo = null
                    }

                    return false
                }
            }

            // 获取存储的认证信息
            const accessToken = sessionStorage.getItem(keys.ACCESS_TOKEN)
            const refreshToken = localStorage.getItem(keys.REFRESH_TOKEN) || sessionStorage.getItem(keys.REFRESH_TOKEN)
            const userInfoStr = sessionStorage.getItem(keys.USER_INFO) || localStorage.getItem(keys.USER_INFO)

            if (refreshToken) {
                // 更新最后活动时间
                if (localStorage.getItem(keys.REFRESH_TOKEN)) {
                    localStorage.setItem(keys.LAST_ACTIVE_TIME, now.toString())
                }

                // 解析用户信息
                if (userInfoStr) {
                    try {
                        const parsedUserInfo = JSON.parse(userInfoStr)
                        if (parsedUserInfo && parsedUserInfo.id) {
                            if (loginType === LOGIN_TYPES.USER) {
                                this.userInfo = parsedUserInfo
                                this.isLoggedIn = true
                            } else {
                                this.adminUserInfo = parsedUserInfo
                                this.isAdminLoggedIn = true
                            }
                        }
                    } catch (e) {
                        console.error(`解析${loginType === LOGIN_TYPES.USER ? '用户' : '管理员'}信息失败:`, e)
                    }
                }

                // 如果没有accessToken,尝试自动登录
                if (!accessToken) {
                    return await this.autoLogin(loginType)
                }

                // 只有在用户信息不存在或为空时才获取最新用户信息
                const currentUserInfo = loginType === LOGIN_TYPES.USER ? this.userInfo : this.adminUserInfo
                if (!currentUserInfo || !currentUserInfo.id) {
                    this.fetchUserInfoByType(loginType).catch(e => {
                        console.error(`获取最新${loginType === LOGIN_TYPES.USER ? '用户' : '管理员'}信息失败:`, e)
                    })
                }

                return loginType === LOGIN_TYPES.USER ? this.isLoggedIn : this.isAdminLoggedIn
            } else {
                // 没有refreshToken,重置登录状态
                if (loginType === LOGIN_TYPES.USER) {
                    this.isLoggedIn = false
                    this.userInfo = null
                } else {
                    this.isAdminLoggedIn = false
                    this.adminUserInfo = null
                }

                return false
            }
        },

        /**
         * 通用获取最新用户信息方法
         * @param {string} loginType - 登录类型 (user/admin)
         * @returns {Promise<void>}
         */
        async fetchUserInfoByType(loginType = LOGIN_TYPES.USER) {
            try {
                const keys = STORAGE_KEYS[loginType.toUpperCase()]
                const userInfoResponse = await userApi.getCurrentUserInfo()

                if (userInfoResponse.code === 200 && userInfoResponse.data) {
                    // 存储用户信息
                    sessionStorage.setItem(keys.USER_INFO, JSON.stringify(userInfoResponse.data))
                    if (localStorage.getItem(keys.REFRESH_TOKEN)) {
                        localStorage.setItem(keys.USER_INFO, JSON.stringify(userInfoResponse.data))
                    }

                    // 更新登录状态
                    if (loginType === LOGIN_TYPES.USER) {
                        this.userInfo = userInfoResponse.data
                        this.isLoggedIn = true
                    } else if (LOGIN_TYPES.ADMIN === loginType) {
                        this.adminUserInfo = userInfoResponse.data
                        this.isAdminLoggedIn = true
                    }
                } else {
                    // 尝试自动登录
                    const loginSuccess = await this.autoLogin(loginType)
                    if (!loginSuccess) {
                        if (loginType === LOGIN_TYPES.USER) {
                            this.isLoggedIn = false
                            this.userInfo = null
                        } else if (loginType === LOGIN_TYPES.ADMIN) {
                            this.isAdminLoggedIn = false
                            this.adminUserInfo = null
                        }
                    }
                }
            } catch (e) {
                console.error(`获取最新${loginType === LOGIN_TYPES.USER ? '用户' : '管理员'}信息失败:`, e)
            }
        },

        /**
         * 通用登录方法
         * @param {string} accessToken - 访问令牌
         * @param {string} refreshToken - 刷新令牌
         * @param {object} userData - 用户数据
         * @param {boolean} rememberMe - 是否记住登录状态
         * @param {string} loginType - 登录类型 (user/admin)
         */
        login(accessToken, refreshToken, userData, rememberMe = false, loginType = LOGIN_TYPES.USER) {
            const keys = STORAGE_KEYS[loginType.toUpperCase()]

            // 存储accessToken
            sessionStorage.setItem(keys.ACCESS_TOKEN, accessToken)

            // 存储refreshToken和用户信息
            if (rememberMe) {
                localStorage.setItem(keys.REFRESH_TOKEN, refreshToken)
                localStorage.setItem(keys.USER_INFO, JSON.stringify(userData))
                localStorage.setItem(keys.LAST_ACTIVE_TIME, Date.now().toString())
            } else {
                sessionStorage.setItem(keys.REFRESH_TOKEN, refreshToken)
            }

            // 无论是否记住登录状态,都在sessionStorage中存储用户信息
            sessionStorage.setItem(keys.USER_INFO, JSON.stringify(userData))

            // 更新登录状态
            if (loginType === LOGIN_TYPES.USER) {
                this.isLoggedIn = true
                this.userInfo = userData
            } else {
                this.isAdminLoggedIn = true
                this.adminUserInfo = userData
            }
        },

        /**
         * 通用清除登录信息方法
         * @param {string} loginType - 登录类型 (user/admin)
         */
        clearLoginInfo(loginType = LOGIN_TYPES.USER) {
            const keys = STORAGE_KEYS[loginType.toUpperCase()]

            // 清除localStorage中的信息
            localStorage.removeItem(keys.REFRESH_TOKEN)
            localStorage.removeItem(keys.USER_INFO)
            localStorage.removeItem(keys.LAST_ACTIVE_TIME)

            // 清除sessionStorage中的信息
            sessionStorage.removeItem(keys.ACCESS_TOKEN)
            sessionStorage.removeItem(keys.USER_INFO)
            sessionStorage.removeItem(keys.REFRESH_TOKEN)
        },

        /**
         * 通用登出方法
         * @param {string} loginType - 登录类型 (user/admin)
         */
        logout(loginType = LOGIN_TYPES.USER) {
            this.clearLoginInfo(loginType)

            // 重置登录状态
            if (loginType === LOGIN_TYPES.USER) {
                this.isLoggedIn = false
                this.userInfo = null
            } else {
                this.isAdminLoggedIn = false
                this.adminUserInfo = null
            }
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

        /**
         * 通用静默刷新token方法
         * @param {string} loginType - 登录类型 (user/admin)
         * @returns {Promise<string|null>} - 新的访问令牌或null
         */
        async silentRefreshToken(loginType = LOGIN_TYPES.USER) {
            try {
                const keys = STORAGE_KEYS[loginType.toUpperCase()]
                // 获取对应登录类型的refreshToken
                const refreshToken = localStorage.getItem(keys.REFRESH_TOKEN) || sessionStorage.getItem(keys.REFRESH_TOKEN)
                
                if (!refreshToken) {
                    this.logout(loginType)
                    return null
                }
                
                const refreshResponse = await authApi.refreshToken(refreshToken)
                
                if (refreshResponse.code === 200) {
                    const newAccessToken = refreshResponse.data.accessToken
                    
                    // 存储新的accessToken
                    sessionStorage.setItem(keys.ACCESS_TOKEN, newAccessToken)
                    
                    // 获取最新的用户信息
                    const userInfoResponse = await userApi.getCurrentUserInfo()
                    if (userInfoResponse.code === 200 && userInfoResponse.data) {
                        sessionStorage.setItem(keys.USER_INFO, JSON.stringify(userInfoResponse.data))
                        
                        // 更新用户信息
                        if (loginType === LOGIN_TYPES.USER) {
                            this.userInfo = userInfoResponse.data
                        } else {
                            this.adminUserInfo = userInfoResponse.data
                        }
                    }
                    
                    return newAccessToken
                } else {
                    this.logout(loginType)
                    return null
                }
            } catch (error) {
                console.error(`静默刷新${loginType === LOGIN_TYPES.USER ? '用户' : '管理员'}token失败:`, error)
                this.logout(loginType)
                return null
            }
        },

        /**
         * 通用检查并刷新token方法
         * @param {string} loginType - 登录类型 (user/admin)
         */
        checkAndRefreshToken(loginType = LOGIN_TYPES.USER) {
            const keys = STORAGE_KEYS[loginType.toUpperCase()]
            const accessToken = sessionStorage.getItem(keys.ACCESS_TOKEN)

            if (!accessToken) return

            const expiryTime = this.parseTokenExpiry(accessToken)
            if (!expiryTime) return

            const now = Date.now()
            const timeUntilExpiry = expiryTime - now

            if (timeUntilExpiry < CONFIG.TOKEN_REFRESH_THRESHOLD && timeUntilExpiry > 0) {
                this.silentRefreshToken(loginType).then(_r => ('/'))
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
            // 检查用户和管理员登录状态
            this.checkUserLoginStatus().then()
            this.checkAdminLoginStatus().then()

            // 设置用户token检查定时器
            if (!this.tokenCheckInterval) {
                this.tokenCheckInterval = setInterval(() => {
                    this.checkAndRefreshUserToken()
                }, CONFIG.TOKEN_CHECK_INTERVAL)
            }

            // 设置管理员token检查定时器
            if (!this.adminTokenCheckInterval) {
                this.adminTokenCheckInterval = setInterval(() => {
                    this.checkAndRefreshAdminToken()
                }, CONFIG.TOKEN_CHECK_INTERVAL)
            }

            window.addEventListener('beforeunload', () => {
                this.clearTokenCheckInterval()
            })

            this.setupLocalStorageListener()

            this.setupUserActivityListener()
        },

        /**
         * 设置localStorage事件监听
         */
        setupLocalStorageListener() {
            // 监听localStorage变化
            window.addEventListener('storage', (event) => {
                // 只处理同源的localStorage变化
                if (event.storageArea !== localStorage) return

                const {key, newValue, oldValue} = event

                // 处理用户登录相关键的变化
                if ([
                    STORAGE_KEYS.USER.REFRESH_TOKEN,
                    STORAGE_KEYS.USER.USER_INFO,
                    STORAGE_KEYS.USER.LAST_ACTIVE_TIME
                ].includes(key)) {
                    if (key === STORAGE_KEYS.USER.REFRESH_TOKEN && newValue === null) {
                        this.userLogout()
                    } else if (key === STORAGE_KEYS.USER.USER_INFO && newValue) {
                        try {
                            this.userInfo = JSON.parse(newValue)
                            this.isLoggedIn = true
                        } catch (e) {
                            console.error('解析用户信息失败:', e)
                        }
                    } else if (key === STORAGE_KEYS.USER.USER_INFO && newValue === null) {
                        this.userLogout()
                    }
                    // 其他情况, 重新检查登录状态
                    else {
                        this.checkUserLoginStatus().then()
                    }
                }

                // 处理管理员登录相关键的变化
                if ([
                    STORAGE_KEYS.ADMIN.REFRESH_TOKEN,
                    STORAGE_KEYS.ADMIN.USER_INFO,
                    STORAGE_KEYS.ADMIN.LAST_ACTIVE_TIME
                ].includes(key)) {
                    if (key === STORAGE_KEYS.ADMIN.REFRESH_TOKEN && newValue === null) {
                        this.adminLogout()
                    } else if (key === STORAGE_KEYS.ADMIN.USER_INFO && newValue) {
                        try {
                            this.adminUserInfo = JSON.parse(newValue)
                            this.isAdminLoggedIn = true
                        } catch (e) {
                            console.error('解析管理员信息失败:', e)
                        }
                    } else if (key === STORAGE_KEYS.ADMIN.USER_INFO && newValue === null) {
                        this.adminLogout()
                    }
                    // 其他情况, 重新检查登录状态
                    else {
                        this.checkAdminLoginStatus().then()
                    }
                }
            })
        },

        /**
         * 更新用户最后活动时间
         */
        updateLastActiveTime() {
            const now = Date.now().toString()

            // 只有记住登录状态的用户才更新最后活动时间
            if (localStorage.getItem(STORAGE_KEYS.USER.REFRESH_TOKEN)) {
                localStorage.setItem(STORAGE_KEYS.USER.LAST_ACTIVE_TIME, now)
            }

            // 只有记住登录状态的管理员才更新最后活动时间
            if (localStorage.getItem(STORAGE_KEYS.ADMIN.REFRESH_TOKEN)) {
                localStorage.setItem(STORAGE_KEYS.ADMIN.LAST_ACTIVE_TIME, now)
            }
        },

        /**
         * 设置用户活动监听
         */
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
                }, CONFIG.ACTIVITY_UPDATE_INTERVAL) // 使用配置的时间间隔
            }

            // 添加事件监听
            activityEvents.forEach(event => {
                window.addEventListener(event, handleActivity, {passive: true})
            })

            // 在应用卸载时清除事件监听
            window.addEventListener('beforeunload', () => {
                activityEvents.forEach(event => {
                    window.removeEventListener(event, handleActivity)
                })
                clearTimeout(activityTimeout)
            })
        },

        /**
         * 清除token检查定时器
         */
        clearTokenCheckInterval() {
            if (this.tokenCheckInterval) {
                clearInterval(this.tokenCheckInterval)
                this.tokenCheckInterval = null
            }

            if (this.adminTokenCheckInterval) {
                clearInterval(this.adminTokenCheckInterval)
                this.adminTokenCheckInterval = null
            }
        }
    }
})
