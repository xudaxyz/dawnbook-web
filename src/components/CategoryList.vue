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
      
      <!-- 具体分类选项 -->
      <li 
        v-for="category in categories" 
        :key="category.id"
        class="category-item"
        :class="{ active: currentCategory === category.id }"
        @click="selectCategory(category.id)"
      >
        <div class="category-link">
          <font-awesome-icon v-if="category.icon" :icon="getFontAwesomeIcon(category.icon)"></font-awesome-icon>
          <i v-else class="el-icon-document"></i>
          <span class="category-name">{{ category.name }}</span>
        </div>
      </li>
    </ul>
    
    <!-- 添加分类按钮（可选功能） -->
    <div class="category-actions" v-if="showActions">
      <el-button type="primary" size="small" @click="$emit('add-category')">
        <font-awesome-icon :icon="['fas', 'plus']"></font-awesome-icon>
        添加分类
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, defineProps } from 'vue'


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
  }
})

// 定义事件
const emit = defineEmits(['category-selected', 'add-category'])

const currentCategory = ref(props.selectedCategory)

// 将字符串格式的FontAwesome图标转换为数组格式
const getFontAwesomeIcon = (iconStr) => {
  if (!iconStr) return null
  
  // 处理fa-solid fa-bars格式
  const parts = iconStr.split(' ')
  if (parts.length === 2) {
    // 将fa-solid转换为fas，fa-regular转换为far，fa-brands转换为fab
    const prefix = parts[0].replace('fa-solid', 'fas').replace('fa-regular', 'far').replace('fa-brands', 'fab')
    const name = parts[1].replace('fa-', '')
    return [prefix, name]
  }
  
  // 如果格式不是预期的，返回null
  return null
}

// 选择分类
const selectCategory = (categoryId) => {
  currentCategory.value = categoryId
  emit('category-selected', categoryId)
}
</script>

<style scoped>
.category-list {
  background-color: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  height: fit-content;
}

.category-title {
  margin: 0 0 20px 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
  padding-bottom: 10px;
  border-bottom: 2px solid #f0f0f0;
}

.categories {
  list-style: none;
  padding: 0;
  margin: 0 0 5px 0;
}

.category-item {
  margin-bottom: 8px;
  transition: all 0.3s ease;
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
  color: #666;
  text-decoration: none;
  transition: all 0.3s ease;
  background-color: #f5f7fa;
}

.category-link:hover {
  background-color: #efefef;
  color: #1890ff;
}

.category-item.active .category-link {
  background-color: #1890ff;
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
</style>
