import { defineStore } from 'pinia'

export const useThemeStore = defineStore('theme', {
  state: () => ({
    isDarkMode: false, // 主题状态
    systemThemeListener: null // 系统主题监听清理函数
  }),

  actions: {
    // 切换主题
    toggleTheme() {
      this.isDarkMode = !this.isDarkMode
      this.saveThemeToLocalStorage(this.isDarkMode)
      this.applyTheme(this.isDarkMode)
    },
    
    // 设置主题
    setTheme(darkMode) {
      this.isDarkMode = darkMode
      this.saveThemeToLocalStorage(darkMode)
      this.applyTheme(darkMode)
    },
    
    // 保存主题到localStorage
    saveThemeToLocalStorage(darkMode) {
      localStorage.setItem('theme', darkMode ? 'dark' : 'light')
    },
    
    // 从localStorage获取主题
    getThemeFromLocalStorage() {
      const savedTheme = localStorage.getItem('theme')
      if (savedTheme) {
        return savedTheme === 'dark'
      }
      // 默认使用系统主题
      return window.matchMedia('(prefers-color-scheme: dark)').matches
    },
    
    // 应用主题
    applyTheme(darkMode) {
      const htmlElement = document.documentElement
      if (darkMode) {
        htmlElement.setAttribute('data-theme', 'dark')
      } else {
        htmlElement.removeAttribute('data-theme')
      }
    },
    
    // 监听系统主题变化
    setupSystemThemeListener() {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
      
      const handleSystemThemeChange = (e) => {
        // 只有当用户未手动设置主题时, 才跟随系统主题
        const savedTheme = localStorage.getItem('theme')
        if (!savedTheme) {
          this.setTheme(e.matches)
        }
      }
      
      // 初始调用
      handleSystemThemeChange(mediaQuery)
      
      // 监听变化
      mediaQuery.addEventListener('change', handleSystemThemeChange)
      
      // 返回清理函数
      return () => {
        mediaQuery.removeEventListener('change', handleSystemThemeChange)
      }
    },
    
    // 初始化主题
    init() {
      // 从localStorage获取主题, 或者使用系统主题
      const darkMode = this.getThemeFromLocalStorage()
      this.setTheme(darkMode)
      
      // 设置系统主题监听
      this.systemThemeListener = this.setupSystemThemeListener()
      
      // 在应用卸载时清理监听
      window.addEventListener('beforeunload', () => {
        this.clearSystemThemeListener()
      })
    },
    
    // 清除系统主题监听
    clearSystemThemeListener() {
      if (this.systemThemeListener) {
        this.systemThemeListener()
        this.systemThemeListener = null
      }
    }
  }
})
