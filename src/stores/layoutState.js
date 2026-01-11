import {defineStore} from 'pinia'

export const useLayoutStore = defineStore('layout', {
  state: () => ({
    // 我的文章页面选项卡状态
    myArticlesActiveTab: '全部创作',
    // 个人中心页面选项卡状态
    profileActiveTab: '0'
  }),

  actions: {
    // 设置我的文章页面选项卡状态
    setMyArticlesActiveTab(tabName) {
      this.myArticlesActiveTab = tabName
    },

    // 设置个人中心页面选项卡状态
    setProfileActiveTab(tabName) {
      this.profileActiveTab = tabName
    },

    // 重置所有布局状态
    resetLayoutState() {
      this.myArticlesActiveTab = '全部创作'
      this.profileActiveTab = '0'
    }
  },

  // 使用pinia-plugin-persistedstate插件实现状态持久化
  persist: {
    key: 'layoutState',
    storage: localStorage,
    pick: ['myArticlesActiveTab', 'profileActiveTab']
  }
})
