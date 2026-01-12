<template>
  <div class="main-layout">
    <!-- 顶部导航栏-->
    <Header/>

    <!-- 主要内容区域 -->
    <main class="main-content">
      <!-- 左侧边栏 -->
      <aside class="left-sidebar" :class="{ hidden: isMobile || !hasLeftSidebar }">
        <slot name="left-sidebar">
          <!-- 左侧边栏默认内容 -->
          <div class="default-sidebar">
            <h3>侧边栏</h3>
          </div>
        </slot>
      </aside>

      <!-- 中间内容区域-->
      <section class="content-area" :class="{
        'full-width': !hasLeftSidebar && !hasRightSidebar,
        'wide-width': !hasLeftSidebar || !hasRightSidebar
      }">
        <slot>
          <!-- 中间内容区域-->
          <div class="default-content">
            <h2>内容区域</h2>
          </div>
        </slot>
      </section>

      <!-- 右侧边栏 -->
      <aside class="right-sidebar" :class="{ hidden: isTablet || isMobile || !hasRightSidebar }">
        <slot name="right-sidebar">
          <!-- 右侧边栏默认内容 -->
          <div class="default-sidebar">
            <h3>右侧边栏</h3>
          </div>
        </slot>
      </aside>
    </main>

    <!-- 底部信息区域-->
    <Footer/>
  </div>
</template>

<script setup>
import {ref, computed, onMounted, onUnmounted, useSlots} from 'vue'
import Header from '../common/Header.vue'
import Footer from '../common/Footer.vue'

// 响应式状态, 用于跟踪窗口宽度
const windowWidth = ref(window.innerWidth)

// 获取插槽
const slots = useSlots()

// 计算设备类型
const isMobile = computed(() => windowWidth.value < 768)
const isTablet = computed(() => windowWidth.value >= 768 && windowWidth.value < 992)

// 计算是否有左侧边栏内容
const hasLeftSidebar = computed(() => {
  return !!slots['left-sidebar']
})

// 计算是否有右侧边栏内容
const hasRightSidebar = computed(() => {
  return !!slots['right-sidebar']
})

// 处理窗口大小变化
const handleResize = () => {
  windowWidth.value = window.innerWidth
}

// 生命周期钩子
onMounted(() => {
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.main-layout {
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: var(--background-color);
}

/* 主要内容区域 */
.main-content {
  flex: 1;
  max-width: 1200px;
  margin: 20px auto;
  padding: 0 20px;
  display: grid;
  grid-template-columns: 200px 1fr 250px;
  gap: 20px;
  width: 100%;
}

.left-sidebar {
  transition: all 0.3s ease;
}

.content-area {
  min-width: 0; /* 防止内容溢出 */
}

.right-sidebar {
  transition: all 0.3s ease;
}

.hidden {
  display: none;
}

/* 响应式布局调整 */
.left-sidebar.hidden + .content-area:not(.wide-width) {
  grid-column: 1 / 3;
}

.content-area.wide-width {
  grid-column: 1 / 3;
}

/* 无左右侧边栏 */
.content-area.full-width {
  grid-column: 1 / 4;
}

@media (max-width: 1199px) {
  .main-content {
    grid-template-columns: 180px 1fr 220px;
  }
}

@media (max-width: 991px) {
  /* 平板设备：隐藏右侧边栏, 调整布局 */
  .main-content {
    grid-template-columns: 180px 1fr;
  }

  .left-sidebar.hidden + .content-area {
    grid-column: 1 / 2;
  }

  .content-area.wide-width,
  .content-area.full-width {
    grid-column: 1 / 2;
  }

  .right-sidebar {
    display: none;
  }
}

@media (max-width: 767px) {
  /* 移动设备：单列布局 */
  .main-content {
    grid-template-columns: 1fr;
    margin: 10px auto;
    padding: 0 15px;
    gap: 15px;
  }

  .left-sidebar,
  .right-sidebar {
    display: none;
  }

  .content-area,
  .content-area.wide-width,
  .content-area.full-width {
    grid-column: 1 / 2;
  }
}

@media (max-width: 480px) {
  .main-content {
    padding: 0 10px;
  }
}


.default-sidebar,
.default-content {
  background-color: var(--card-background);
  border-radius: 8px;
  padding: 20px;
  box-shadow: var(--shadow-md);
  min-height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary-color);
}

</style>
