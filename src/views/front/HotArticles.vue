<template>
  <MainLayout>
    <!-- 中间内容 - 热门文章列表 -->
    <div class="content-wrapper" v-loading="loading" element-loading-text="加载中..">
      <div class="hot-articles-header">
        <div class="hot-articles-title-container">
          <h1 class="hot-articles-title">
            <font-awesome-icon :icon="['fas', 'fire']" size="1x"></font-awesome-icon> 热门文章排行榜
          </h1>
          <p class="hot-articles-subtitle">基于浏览量、点赞数和评论数综合排名</p>
        </div>
      </div>

      <div class="hot-articles-list">
        <div
            v-for="(article, index) in hotArticles"
            :key="article.id"
            class="hot-article-item"
            :class="{
            'hot-article-top-3': index < 3,
            'hot-article-with-image': article.coverImage && article.coverImage !== '' && article.coverImage !== null
          }"
        >
          <!-- 排名序号 -->
          <div class="hot-article-rank">
            {{ index + 1 }}
          </div>

          <!-- 文章内容 -->
          <div class="hot-article-content">
            <h3 class="hot-article-title" @click="handleArticleClick(article)">
              {{ article.title }}
            </h3>

            <!-- 文章简介 -->
            <p class="hot-article-summary">
              {{ article.summary || '暂无简介...'}}
            </p>

            <!-- 文章元信息 -->
            <div class="hot-article-meta">
              <span class="hot-article-author">
                {{ article.nickname }}
              </span>
              <span class="hot-article-views">
                <font-awesome-icon :icon="['fas', 'eye']" size="1x"></font-awesome-icon>
                {{ formatNumber(article.viewCount || 0) }}
              </span>
              <span class="hot-article-likes">
                <font-awesome-icon :icon="['fas', 'thumbs-up']" size="1x"></font-awesome-icon>
                {{ formatNumber(article.likeCount || 0) }}
              </span>
              <span class="hot-article-comments">
                <font-awesome-icon :icon="['fas', 'comment']" size="1x"></font-awesome-icon>
                {{ formatNumber(article.commentCount || 0) }}
              </span>
              <span class="hot-article-share" @click="handleShare(article.id)">
                <font-awesome-icon :icon="['fas', 'share']" size="1x"></font-awesome-icon>
              </span>
            </div>
          </div>

          <!-- 文章封面图 -->
          <div class="hot-article-image" v-if="article.coverImage && article.coverImage !== '' && article.coverImage !== null">
            <img v-lazy="article.coverImage" :alt="article.title" class="cover-image" />
          </div>
        </div>

        <!-- 无数据提示 -->
        <div v-if="hotArticles.length === 0" class="no-data">
          <p>暂无热门文章</p>
        </div>
      </div>
    </div>

    <!-- 右侧边栏：最新文章和标签云-->
    <template #right-sidebar>
      <LatestArticles
          :articles="latestArticles"
          :limit="10"
          @article-click="handleArticleClick"
      />
      <TagCloud
          :tags="tags"
          :dynamic-size="true"
          :random-color="true"
          @tag-click="handleTagClick"
      />
    </template>
  </MainLayout>
</template>

<script setup>
import {onMounted, ref} from 'vue';
import {useRouter} from 'vue-router';
import MainLayout from '../../components/layout/MainLayout.vue';
import LatestArticles from '../../components/article/LatestArticles.vue';
import TagCloud from '../../components/article/TagCloud.vue';
import {ElMessage} from "element-plus";
import {articleApi, indexApi} from '@/api/index.js';
import {formatNumber} from '@/utils/format/index.js';

// 路由实例
const router = useRouter();

// 状态数据
const hotArticles = ref([]);
const latestArticles = ref([]);
const tags = ref([]);
const loading = ref(false);

// 加载数据函数
const loadData = async () => {
  loading.value = true;

  try {
    // 获取热门文章(前20条)
    const hotResult = await indexApi.getHotArticles(20);
    if (hotResult.code === 200) {
      hotArticles.value = hotResult.data;
    }

    // 获取最新文章(右侧边栏)
    const latestResult = await indexApi.getLatestArticles(10);
    if (latestResult.code === 200) {
      latestArticles.value = latestResult.data;
    }

    // 获取标签云数据
    const tagsResult = await indexApi.getAllTags();
    if (tagsResult.code === 200) {
      tags.value = tagsResult.data;
    }
  } catch (error) {
      ElMessage.error('加载热门文章失败, 请稍后重试');
    } finally {
    loading.value = false;
  }
};

// 处理文章点击
const handleArticleClick = (article) => {
  router.push(`/article/${article.id}`);
};

// 处理标签点击
const handleTagClick = async (tag) => {
  await router.push({
    path: '/index',
    query: {search: tag.name}
  });
};

// 处理分享
const handleShare = async (articleId) => {
  try {
    // 调用API更新分享文章
    await articleApi.updateShareCount(articleId, 1);

    // 实现复制链接功能
    const articleUrl = `${window.location.origin}/article/${articleId}`;
    await navigator.clipboard.writeText(articleUrl);
    ElMessage.success('分享成功, 链接已复制到剪贴板');
  } catch (error) {
    ElMessage.error('分享失败, 请稍后重试');
  }
};

// 组件挂载时加载数据
onMounted(() => {
  loadData();
});
</script>

<style scoped>
.hot-articles-header {
  padding: 20px 0 30px 0;
  border-bottom: 1px solid var(--border-color);
}

.hot-articles-title-container {
  display: flex;
  align-items: baseline;
  gap: 16px;
  flex-wrap: wrap;
}

.hot-articles-title {
  font-size: 22px;
  font-weight: 700;
  color: var(--text-color);
  margin: 0;
  display: flex;
  align-items: center;
  gap: 10px;
}

.hot-articles-title i {
  color: #ff4d4f;
}

.hot-articles-subtitle {
  font-size: 12px;
  color: var(--text-secondary-color);
  margin: 0;
  font-weight: 400;
}

.hot-articles-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.hot-article-item {
  display: flex;
  align-items: flex-start;
  padding: 16px;
  border-radius: 8px;
  background-color: var(--card-background);
  box-shadow: var(--shadow-sm);
  transition: all 0.3s ease;
  position: relative;
}

.hot-article-item:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.hot-article-top-3 {
  border-left: 4px solid var(--hot-article-top1-border);
}

/* 前三名文章的背景颜色依次变淡 */
.hot-article-top-3:nth-child(1) {
  background-color: var(--hot-article-top1-bg); /* 最深 */
  border-left-color: var(--hot-article-top1-border);
}

.hot-article-top-3:nth-child(2) {
  background-color: var(--hot-article-top2-bg); /* 中等 */
  border-left-color: var(--hot-article-top2-border);
}

.hot-article-top-3:nth-child(3) {
  background-color: var(--hot-article-top3-bg); /* 最浅 */
  border-left-color: var(--hot-article-top3-border);
}

/* 其他文章的样式 */
.hot-article-item:not(.hot-article-top-3) {
  border-left: 4px solid var(--hot-article-normal-border); /* 浅灰色 */
}

.hot-article-rank {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  margin-right: 16px;
  font-size: 18px;
  font-weight: 700;
  color: var(--text-secondary-color);
  border-radius: 4px;
  background-color: var(--hover-background);
  flex-shrink: 0;
}

.hot-article-top-3 .hot-article-rank {
  background-color: #ff4d4f;
  color: #fff;
}

.hot-article-top-3:nth-child(2) .hot-article-rank {
  background-color: #faad14;
}

.hot-article-top-3:nth-child(3) .hot-article-rank {
  background-color: #1890ff;
}

.hot-article-content {
  flex: 1;
  min-width: 0;
}

.hot-article-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-color);
  margin: 0 0 8px 0;
  cursor: pointer;
  line-height: 1.4;
}

.hot-article-title:hover {
  color: var(--primary-color);
}

.hot-article-summary {
  font-size: 14px;
  color: var(--text-secondary-color);
  margin: 0 0 12px 0;
  line-height: 1.5;
  display: -webkit-box;
  line-clamp: 2;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.hot-article-meta {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 12px;
  color: var(--text-tertiary-color);
  flex-wrap: wrap;
}

.hot-article-author {
  font-weight: 500;
  color: var(--text-secondary-color);
}

.hot-article-views,
.hot-article-likes,
.hot-article-comments {
  display: flex;
  align-items: center;
  gap: 4px;
}

.hot-article-share {
  display: flex;
  align-items: center;
  gap: 0;
  padding: 4px 8px;
  border-radius: 12px;
  background-color: transparent;
  border: 1px solid transparent;
  color: var(--text-secondary-color);
  font-size: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.hot-article-share:hover {
  border-color: var(--primary-color);
  color: var(--primary-color);
  background-color: var(--primary-light);
}

.hot-article-image {
  margin-left: 16px;
  flex-shrink: 0;
  width: 100px;
  height: 75px;
  border-radius: 4px;
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}

.hot-article-with-image .hot-article-content {
  max-width: calc(100% - 160px);
}

.cover-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.hot-article-item:hover .cover-image {
  transform: scale(1.05);
}

.no-data {
  text-align: center;
  padding: 60px 20px;
  color: var(--text-secondary-color);
  background-color: var(--card-background);
  border-radius: 8px;
  box-shadow: var(--shadow-sm);
}

@media (max-width: 768px) {
  .hot-articles-title {
    font-size: 24px;
  }

  .hot-article-item {
    padding: 12px;
  }

  .hot-article-rank {
    width: 28px;
    height: 28px;
    font-size: 16px;
    margin-right: 12px;
  }

  .hot-article-title {
    font-size: 15px;
  }

  .hot-article-summary {
    font-size: 13px;
  }

  .hot-article-meta {
    gap: 12px;
  }

  .hot-article-image {
    width: 80px;
    height: 60px;
    margin-left: 12px;
  }

  .hot-article-with-image .hot-article-content {
    max-width: calc(100% - 130px);
  }
}

@media (max-width: 480px) {
  .hot-articles-header {
    padding: 16px 0;
  }

  .hot-articles-title {
    font-size: 20px;
  }

  .hot-article-item {
    padding: 10px;
  }

  .hot-article-rank {
    width: 24px;
    height: 24px;
    font-size: 14px;
    margin-right: 10px;
  }

  .hot-article-title {
    font-size: 14px;
  }

  .hot-article-summary {
    font-size: 12px;
    margin-bottom: 8px;
  }

  .hot-article-meta {
    gap: 8px;
    font-size: 11px;
  }

  .hot-article-image {
    width: 60px;
    height: 45px;
    margin-left: 8px;
  }

  .hot-article-with-image .hot-article-content {
    max-width: calc(100% - 100px);
  }

  .hot-article-share {
    padding: 2px 8px;
    font-size: 11px;
  }
}
</style>