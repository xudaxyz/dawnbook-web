<template>
  <div class="tag-cloud-container">
    <div class="tag-cloud-header">
      <h3><font-awesome-icon :icon="['fas', 'tags']" size="1x"></font-awesome-icon> 标签云</h3>
    </div>
    
    <div v-if="tags.length === 0" class="no-data">
      <p>暂无标签</p>
    </div>
    
    <div v-else class="tags-wrapper">
      <el-tag
        v-for="tag in tags"
        :key="tag.id"
        :size="getTagSize(tag)"
        :type= "getTagType(tag)"
        class="tag-item"
        @click="handleTagClick(tag)"
      >
        {{ tag.name }}
      </el-tag>
    </div>
  </div>
</template>

<script setup>

// Props
const props = defineProps({
  tags: {
    type: Array,
    default: () => []
  },
  // 是否根据标签数量动态调整大小
      dynamicSize: {
    type: Boolean,
    default: true
  },
  // 是否随机显示颜色
  randomColor: {
    type: Boolean,
    default: true
  }
});

// Emits
const emit = defineEmits(['tag-click']);

// 处理标签点击
const handleTagClick = (tag) => {
  emit('tag-click', tag);
};

// 获取标签大小
const getTagSize = (tag) => {
  if (!props.dynamicSize) {
    return 'default';
  }
  
  // 根据标签数量确定大小
  const maxCount = Math.max(...props.tags.map(t => t.count), 1);
  const minCount = Math.min(...props.tags.map(t => t.count), 1);
  const range = maxCount - minCount;
  
  if (range === 0) {
    return 'normal';
  }
  
  const ratio = (tag.count - minCount) / range;
  
  if (ratio > 0.7) {
    return 'large';
  } else if (ratio > 0.4) {
    return 'default';
  } else {
    return 'small';
  }
};

// 获取标签类型(颜色)
const getTagType = (tag) => {
  if (!props.randomColor) {
    return 'info';
  }
  
  // 使用标签ID生成一致的颜色类型
  const types = ['primary', 'success', 'warning', 'info', 'danger'];
  return types[tag.id % types.length];
};
</script>

<style scoped>
.tag-cloud-container {
  background-color: var(--card-background);
  border-radius: 8px;
  padding: 16px;
  box-shadow: var(--shadow-md);
  transition: box-shadow 0.3s ease;
}

.tag-cloud-container:hover {
  box-shadow: var(--shadow-lg);
}

.tag-cloud-header {
  margin-bottom: 16px;
}

.tag-cloud-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: var(--text-color);
  display: flex;
  align-items: center;
}

.tag-cloud-header h3 i {
  margin-right: 8px;
  color: var(--primary-color);
}

.no-data {
  text-align: center;
  padding: 20px 0;
  color: var(--text-secondary-color);
}

.tags-wrapper {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.tag-item {
  cursor: pointer;
  transition: all 0.3s ease;
  margin-bottom: 8px;
}

.tag-item:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

/* 动画效果 */
@keyframes float {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-2px);
  }
}

.tag-item:nth-child(5n+1):hover {
  animation: float 3s ease-in-out infinite;
}

.tag-item:nth-child(5n+2):hover {
  animation: float 3.2s ease-in-out infinite;
}

.tag-item:nth-child(5n+3):hover {
  animation: float 2.8s ease-in-out infinite;
}

.tag-item:nth-child(5n+4):hover {
  animation: float 3.4s ease-in-out infinite;
}

.tag-item:nth-child(5n+5):hover {
  animation: float 3.6s ease-in-out infinite;
}

/* 响应式设计*/
@media (max-width: 768px) {
  .tag-cloud-container {
    padding: 12px;
  }
  
  .tag-cloud-header h3 {
    font-size: 16px;
  }
  
  .tags-wrapper {
    gap: 6px;
  }
  
  .tag-item {
    margin-bottom: 6px;
  }
}

@media (max-width: 480px) {
  .tags-wrapper {
    gap: 4px;
  }
}
</style>
