<template>
  <div class="hot-articles-container">
    <div class="hot-articles-header">
      <h3><font-awesome-icon :icon="['fas', 'fire']" size="1x"></font-awesome-icon> 热门文章</h3>
    </div>
    
    <div v-if="articles.length === 0" class="no-data">
      <p>暂无热门文章</p>
    </div>
    
    <ul v-else class="hot-articles-list">
      <li 
        v-for="(article, index) in limitedArticles" 
        :key="article.id" 
        class="hot-article-item"
        :class="{ 'hot-article-top': index < 5 }"
      >
        <span class="hot-article-rank">{{ index + 1 }}</span>
        <a 
          href="#" 
          class="hot-article-link" 
          :title="article.title"
          @click.prevent="handleArticleClick(article)"
        >
          {{ truncateTitle(article.title, 30) }}
        </a>
        <span class="hot-article-views">
          <font-awesome-icon :icon="['fas', 'eye']" size="1x"></font-awesome-icon> {{ formatNumber(article.viewCount) }}
        </span>
      </li>
    </ul>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import config from '../../config/index.js';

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

// 格式化数字
const formatNumber = (num) => {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + 'w';
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k';
  }
  return num?.toString();
};
</script>

<style scoped>
.hot-articles-container {
  background-color: var(--card-background);
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 20px;
  box-shadow: var(--shadow-md);
  transition: box-shadow 0.3s ease;
}

.hot-articles-container:hover {
  box-shadow: var(--shadow-lg);
}

.hot-articles-header {
  margin-bottom: 16px;
  position: relative;
}

.hot-articles-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: var(--text-color);
  display: flex;
  align-items: center;
}

.hot-articles-header h3 i {
  margin-right: 8px;
  color: #ff4d4f;
}

.no-data {
  text-align: center;
  padding: 20px 0;
  color: var(--text-secondary-color);
}

.hot-articles-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.hot-article-item {
  display: flex;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid var(--border-color);
  transition: all 0.3s ease;
}

.hot-article-item:last-child {
  border-bottom: none;
}

.hot-article-item:hover {
  background-color: var(--hover-background);
  padding-left: 4px;
}

.hot-article-rank {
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

.hot-article-top:nth-child(1) .hot-article-rank {
  background: #ff4d4f;
  color: #fff;
}

.hot-article-top:nth-child(2) .hot-article-rank {
  background: #faad14;
  color: #fff;
}

.hot-article-top:nth-child(3) .hot-article-rank {
  background: #1890ff;
  color: #fff;
}

.hot-article-top:nth-child(4) .hot-article-rank {
  background: #52e4d3;
  color: #fff;
}

.hot-article-top:nth-child(5) .hot-article-rank {
  background: #d6a4ef;
  color: #fff;
}

.hot-article-link {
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

.hot-article-link:hover {
  color: var(--primary-color);
}

.hot-article-views {
  font-size: 12px;
  color: var(--text-secondary-color);
  margin-left: 10px;
  display: flex;
  align-items: center;
}

.hot-article-views i {
  margin-right: 4px;
  font-size: 12px;
}

@media (max-width: 768px) {
  .hot-articles-container {
    padding: 12px;
    margin-bottom: 16px;
  }
  
  .hot-articles-header h3 {
    font-size: 16px;
  }
  
  .hot-article-link {
    font-size: 13px;
  }
  
  .hot-article-rank {
    width: 18px;
    height: 18px;
    font-size: 11px;
  }
}

@media (max-width: 480px) {
  .hot-article-item {
    padding: 6px 0;
  }
  
  .hot-article-link {
    font-size: 12px;
  }
  
  .hot-article-views {
    font-size: 11px;
  }
}
</style>
