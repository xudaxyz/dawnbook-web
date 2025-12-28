<script setup>
// 基础应用组件
import { useThemeStore } from './stores/theme'

// 初始化主题
const themeStore = useThemeStore()
themeStore.init()
</script>

<template>
  <div class="app-container">
    <router-view />
  </div>
</template>

<style scoped>
.app-container {
  margin: 0 auto;
  background-color: var(--background-color);
  min-height: 100vh;
  transition: background-color 0.3s ease;
}
</style>

