<script setup>
// 基础应用组件
import { useTheme } from './composables/useTheme'

// 初始化主题useTheme()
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

