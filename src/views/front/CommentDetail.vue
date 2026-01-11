<template>
  <div class="comment-detail-page">
    <!-- 头部组件 -->
    <Header/>

    <!-- 中间正文区域 -->
    <main class="comment-detail-main">
      <div class="comment-detail-container">
        <!-- 文章信息摘要 -->
        <div class="article-summary" v-if="article">
          <h1 class="article-title">{{ article.title }}</h1>
          <div class="article-meta">
            <span class="user-name">{{ article.nickname || article.username || '' }}</span>
            <span class="publish-time">{{ article.publishTime }}</span>
            <span class="article-category">{{ article.categoryName }}</span>
            <el-tag size="small" type="primary">{{ article.original ? '原创' : '转载' }}</el-tag>
          </div>
        </div>
        
        <!-- 评论组件 -->
        <Comments :article-id="articleId" :comment-count="article?.commentCount || 0" />
      </div>
    </main>

    <!-- 底部组件 -->
    <Footer/>
  </div>
</template>

<script setup>
import { ref, computed, watchEffect } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElTag } from 'element-plus'
import Header from '../../components/common/Header.vue'
import Footer from '../../components/common/Footer.vue'
import Comments from '../../components/article/Comments.vue'
import { articleApi } from '../../api/index.js'

const route = useRoute()
const router = useRouter()
const article = ref(null)
const loading = ref(true)
const articleId = computed(() => route.params.id)

// 加载文章摘要
const loadArticleSummary = async () => {
  loading.value = true
  try {
    const result = await articleApi.getArticleDetailById(articleId.value)
    if (result.code !== 200) {
      ElMessage.error(result.message || '加载失败')
      return
    }
    article.value = result.data
  } catch (error) {
    ElMessage.error('加载文章详情失败')
  } finally {
    loading.value = false
  }
}

// 监听路由参数变化, 重新加载文章摘要
watchEffect(async () => {
  if (articleId.value) {
    await loadArticleSummary()
  }
})
</script>

<style scoped>
.comment-detail-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: #f5f7fa;
}

.comment-detail-main {
  flex: 1;
  padding: 20px 0;
}

.comment-detail-container {
  max-width: 800px;
  margin: 0 auto;
  width: 100%;
  padding: 0 20px;
}

.article-summary {
  background-color: #ffffff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  padding: 32px;
  margin-bottom: 24px;
  transition: all 0.3s ease;
}

.article-summary:hover {
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
}

.article-title {
  font-size: 28px;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 16px;
  line-height: 1.4;
}

.article-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  font-size: 14px;
  color: #606266;
  padding-top: 16px;
  border-top: 1px solid #f0f2f5;
}

.user-name {
  font-weight: 500;
  color: #303133;
}

.publish-time {
  color: #909399;
}

.article-category {
  color: #606266;
}

@media (max-width: 768px) {
  .comment-detail-container {
    padding: 0 15px;
  }
  
  .article-summary {
    padding: 24px;
  }
  
  .article-title {
    font-size: 24px;
  }
  
  .article-meta {
    gap: 12px;
    font-size: 13px;
  }
}
</style>
