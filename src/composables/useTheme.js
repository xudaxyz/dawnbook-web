import { ref, onMounted, watch } from 'vue'

// 主题管理composable
export function useTheme() {
  // 响应式主题状态
  const isDarkMode = ref(false)
  
  // 切换主题
  const toggleTheme = () => {
    isDarkMode.value = !isDarkMode.value
    saveThemeToLocalStorage(isDarkMode.value)
    applyTheme(isDarkMode.value)
  }
  
  // 设置主题
  const setTheme = (darkMode) => {
    isDarkMode.value = darkMode
    saveThemeToLocalStorage(darkMode)
    applyTheme(darkMode)
  }
  
  // 保存主题到localStorage
  const saveThemeToLocalStorage = (darkMode) => {
    localStorage.setItem('theme', darkMode ? 'dark' : 'light')
  }
  
  // 从localStorage获取主题
  const getThemeFromLocalStorage = () => {
    const savedTheme = localStorage.getItem('theme')
    if (savedTheme) {
      return savedTheme === 'dark'
    }
    // 默认使用系统主题
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  }
  
  // 应用主题
  const applyTheme = (darkMode) => {
    const htmlElement = document.documentElement
    if (darkMode) {
      htmlElement.setAttribute('data-theme', 'dark')
    } else {
      htmlElement.removeAttribute('data-theme')
    }
  }
  
  // 监听系统主题变化
  const setupSystemThemeListener = () => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    
    const handleSystemThemeChange = (e) => {
      // 只有当用户未手动设置主题时，才跟随系统主题
      const savedTheme = localStorage.getItem('theme')
      if (!savedTheme) {
        setTheme(e.matches)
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
  }
  
  // 初始化主题
  const initTheme = () => {
    // 从localStorage获取主题，或者使用系统主题
    const darkMode = getThemeFromLocalStorage()
    setTheme(darkMode)
    
    // 设置系统主题监听
    return setupSystemThemeListener()
  }
  
  // 组件挂载时初始化主题
  onMounted(() => {
    initTheme()
  })
  
  return {
    isDarkMode,
    toggleTheme,
    setTheme
  }
}
