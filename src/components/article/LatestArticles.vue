<template>
  <div class="latest-articles-container">
    <div class="latest-articles-header">
      <h3><font-awesome-icon :icon="['fas', 'bolt']" size="1x"></font-awesome-icon> 最新文章</h3>
    </div>
    
    <div v-if="articles.length === 0" class="no-data">
      <p>暂无最新文章</p>
    </div>
    
    <ul v-else class="latest-articles-list">
      <li 
        v-for="(article, index) in limitedArticles" 
        :key="article.id" 
        class="latest-article-item"
        :class="{ 'latest-article-top': index < 5 }"
      >
        <span class="latest-article-rank">{{ index + 1 }}</span>
        <a 
          href="#" 
          class="latest-article-link" 
          :title="article.title"
          @click.prevent="handleArticleClick(article)"
        >
          {{ truncateTitle(article.title, 30) }}
        </a>
        <span class="latest-article-time">
          {{ formatRelativeTime(article.publishTime) }}
        </span>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import config from '../../config/index.js';
import { formatRelativeTime } from '@/utils/date/index.js';

// Props
const props = defineProps({
  articles: {
    type: Array,
    default: () => []
  },
  limit: {
    type: Number,
    default: config.hotArticles.maxCount
  }
});

// Emits
const emit = defineEmits(['article-click']);

// 计算属性：限制显示数量的文章列表
const limitedArticles = computed(() => {
  return props.articles.slice(0, props.limit);
});

// 处理文章点击
const handleArticleClick = (article) => {
  emit('article-click', article);
};

// 截断标题
const truncateTitle = (title, maxLength) => {
  if (title.length <= maxLength) {
    return title;
  }
  return title.substring(0, maxLength) + '...';
};
</script>

<style scoped>
.latest-articles-container {
  background-color: var(--card-background);
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 20px;
  box-shadow: var(--shadow-md);
  transition: box-shadow 0.3s ease;
}

.latest-articles-container:hover {
  box-shadow: var(--shadow-lg);
}

.latest-articles-header {
  margin-bottom: 16px;
  position: relative;
}

.latest-articles-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: var(--text-color);
  display: flex;
  align-items: center;
}

.latest-articles-header h3 i {
  margin-right: 8px;
  color: #ff4d4f;
}

.no-data {
  text-align: center;
  padding: 20px 0;
  color: var(--text-secondary-color);
}

.latest-articles-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.latest-article-item {
  display: flex;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid var(--border-color);
  transition: all 0.3s ease;
}

.latest-article-item:last-child {
  border-bottom: none;
}

.latest-article-item:hover {
  background-color: var(--hover-background);
  padding-left: 4px;
}

.latest-article-rank {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  margin-right: 10px;
  font-size: 12px;
  font-weight: 600;
  color: var(--text-secondary-color);
  background: var(--hover-background);
  border-radius: 4px;
}

.latest-article-top:nth-child(1) .latest-article-rank {
  background: #ff4d4f;
  color: #fff;
}

.latest-article-top:nth-child(2) .latest-article-rank {
  background: #faad14;
  color: #fff;
}

.latest-article-top:nth-child(3) .latest-article-rank {
  background: #1890ff;
  color: #fff;
}

.latest-article-top:nth-child(4) .latest-article-rank {
  background: #52e4d3;
  color: #fff;
}

.latest-article-top:nth-child(5) .latest-article-rank {
  background: #d6a4ef;
  color: #fff;
}

.latest-article-link {
  flex: 1;
  font-size: 14px;
  color: var(--text-color);
  text-decoration: none;
  line-height: 1.5;
  transition: color 0.3s ease;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.latest-article-link:hover {
  color: var(--primary-color);
}

.latest-article-time {
  font-size: 12px;
  color: var(--text-secondary-color);
  margin-left: 10px;
  white-space: nowrap;
}

@media (max-width: 768px) {
  .latest-articles-container {
    padding: 12px;
    margin-bottom: 16px;
  }
  
  .latest-articles-header h3 {
    font-size: 16px;
  }
  
  .latest-article-link {
    font-size: 13px;
  }
  
  .latest-article-rank {
    width: 18px;
    height: 18px;
    font-size: 11px;
  }
}

@media (max-width: 480px) {
  .latest-article-item {
    padding: 6px 0;
  }
  
  .latest-article-link {
    font-size: 12px;
  }
  
  .latest-article-time {
    font-size: 11px;
  }
}
</style>
