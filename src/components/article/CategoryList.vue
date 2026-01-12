<template>
  <div class="category-list">
    <h3 class="category-title">文章分类</h3>
    
    <!-- 分类列表 -->
    <ul class="categories">
      <!-- 全部文章选项 -->
      <li 
        class="category-item"
        :class="{ active: currentCategory === 0 }"
        @click="selectCategory(0)"
      >
        <div class="category-link">
          <font-awesome-icon :icon="['fas', 'bars']"></font-awesome-icon>
          <span class="category-name">全部文章</span>
        </div>
      </li>
      
      <!-- 显示的分类选项 -->
      <li 
        v-for="category in displayCategories" 
        :key="category.id"
        class="category-item"
        :class="{ active: currentCategory === category.id }"
        @click="selectCategory(category.id)"
      >
        <div class="category-link">
          <span class="category-name">{{ category.name }}</span>
        </div>
      </li>
      
      <!-- 更多分类按钮 -->
      <li v-if="!showAllCategories && hasMoreCategories" class="category-item more-item">
        <div class="category-link more-link" @click="showAllCategories = true">
          <span class="category-name">更多分类
          <font-awesome-icon :icon="['fas', 'ellipsis-h']"></font-awesome-icon>
          </span>
        </div>
      </li>
    </ul>
    
    <!-- 添加分类按钮(可选功能) -->
    <div class="category-actions" v-if="showActions">
      <el-button type="primary" size="small" @click="$emit('add-category')">
        <font-awesome-icon :icon="['fas', 'plus']"></font-awesome-icon>
        添加分类
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, defineProps, computed } from 'vue'


const props = defineProps({
  // 分类数据列表
  categories: {
    type: Array,
    default: () => []
  },
  // 当前选中的分类ID
  selectedCategory: {
    type: Number,
    default: 0  // 0 代表全部文章
  },
  // 是否显示统计信息
  showStats: {
    type: Boolean,
    default: true
  },
  // 是否显示操作按钮
  showActions: {
    type: Boolean,
    default: false
  },
  // 最大显示分类数量
  maxDisplayCount: {
    type: Number,
    default: 10
  }
})

// 定义事件
const emit = defineEmits(['category-selected', 'add-category'])

const currentCategory = ref(props.selectedCategory)
const showAllCategories = ref(false)

// 计算属性：显示的分类列表
const displayCategories = computed(() => {
  if (showAllCategories.value) {
    return props.categories
  }
  return props.categories.slice(0, props.maxDisplayCount)
})

// 计算属性：是否有更多分类
const hasMoreCategories = computed(() => {
  return props.categories.length > props.maxDisplayCount
})

// 选择分类
const selectCategory = (categoryId) => {
  currentCategory.value = categoryId
  emit('category-selected', categoryId)
}
</script>

<style scoped>
.category-list {
  background-color: var(--card-background);
  border-radius: 8px;
  padding: 20px;
  box-shadow: var(--shadow-md);
  height: fit-content;
  position: relative;
}

.category-title {
  margin: 0 0 20px 0;
  font-size: 18px;
  font-weight: 600;
  color: var(--text-color);
  padding-bottom: 10px;
  border-bottom: 2px solid var(--border-color);
}

.categories {
  list-style: none;
  padding: 0;
  margin: 0 0 5px 0;
}

.category-item {
  margin-bottom: 8px;
  transition: all 0.3s ease;
  position: relative;
}

.category-item:hover {
  transform: translateX(5px);
}

.category-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-radius: 6px;
  color: var(--text-secondary-color);
  text-decoration: none;
  transition: all 0.3s ease;
  background-color: var(--hover-background);
}

.category-link:hover {
  background-color: var(--active-background);
  color: var(--primary-color);
}

.category-item.active .category-link {
  background-color: var(--primary-color);
  color: #fff;
}

.category-link i {
  margin-right: 8px;
  font-size: 16px;
}

.category-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 更多分类按钮样式 */
.more-item {
  cursor: pointer;
  margin-top: 4px; /* 添加顶部间距 */
}

.more-link {
  position: relative;
  font-weight: 500; /* 稍微加粗 */
  justify-content: flex-start; /* 左侧对齐 */
}

.more-link:hover {
  background-color: var(--active-background);
  color: var(--primary-color);
}

.category-stats p {
  margin: 5px 0;
}

.category-actions {
  margin-top: 15px;
  text-align: center;
}

@media (max-width: 767px) {
  .category-list {
    padding: 15px;
  }
  
  .category-title {
    font-size: 16px;
    margin-bottom: 15px;
  }
  
  .category-link {
    padding: 8px 10px;
  }
  
  .category-link i {
    font-size: 14px;
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.category-item {
  animation: fadeIn 0.3s ease;
}

.category-item:nth-child(2) { animation-delay: 0.1s; }
.category-item:nth-child(3) { animation-delay: 0.2s; }
.category-item:nth-child(4) { animation-delay: 0.3s; }
.category-item:nth-child(5) { animation-delay: 0.4s; }
.category-item:nth-child(6) { animation-delay: 0.5s; }
.category-item:nth-child(7) { animation-delay: 0.6s; }
.category-item:nth-child(8) { animation-delay: 0.7s; }
.category-item:nth-child(9) { animation-delay: 0.8s; }
.category-item:nth-child(10) { animation-delay: 0.9s; }
.category-item:nth-child(11) { animation-delay: 1.0s; }
.category-item:nth-child(12) { animation-delay: 1.1s; }
.category-item:nth-child(13) { animation-delay: 1.2s; }
.category-item:nth-child(14) { animation-delay: 1.3s; }
.category-item:nth-child(15) { animation-delay: 1.4s; }
</style>
