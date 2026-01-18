<template>
  <div class="article-list">
    <!-- 文章列表 -->
    <div class="articles-container">
      <!-- 加载状态-->
      <div class="loading-state" v-if="loading">
        <el-skeleton :rows="3" animated/>
      </div>

      <!-- 空状态-->
      <div class="empty-state" v-else-if="articles.length === 0">
        <el-empty description="暂无文章"/>
      </div>

      <!-- 文章列表 -->
      <div
          v-for="article in articles"
          :key="article.id || article.articleId"
          class="article-item"
          :class="{ 'has-cover': article.coverImage && article.coverImage !== '' && article.coverImage !== null }"
      >
        <!-- 文章内容 -->
        <div class="article-content">
          <!-- 文章标题 -->
          <h3 class="article-title">
            <router-link :to="`/article/${article.id || article.articleId}`" class="title-link">
              {{ article.title }}
            </router-link>
          </h3>

          <!-- 文章内容摘要 -->
        <p class="article-summary">{{ article.summary || '暂无简介...'}}</p>

        <!-- 文章元数据-->
        <div class="article-meta">
          <!-- 作者信息-->
          <div class="author-info">
            <router-link :to="`/user/${article.userId || article.id}`" class="author-link">
              <img
                  :src="article.avatar || defaultAvatar"
                  :alt="article.nickname"
                  class="author-avatar"
                  v-if="showAuthorAvatar"
              />
              <span class="author-name">{{ article.nickname || article.username }}</span>
            </router-link>
          </div>

          <!-- 发布时间 -->
          <span class="publish-time">
           <font-awesome-icon :icon="['fas', 'clock']" class="mr-1"></font-awesome-icon>
            {{ formatRelativeTime(article.publishTime) }}
          </span>

          <!-- 阅读数-->
          <span class="view-count">
            <font-awesome-icon :icon="['fas', 'eye']" class="mr-1"></font-awesome-icon>
            {{ article.viewCount || 0 }}
          </span>

          <!-- 评论数-->
          <span class="comment-count" v-if="article.comments">
            <font-awesome-icon :icon="['fas', 'comment-dots']" class="mr-1"></font-awesome-icon>
            {{ article.commentCount }} 评论
          </span>

          <!-- 分类标签 -->
          <div class="category-tag" v-if="article.category">
            <el-tag size="small" :effect="tagEffect">
              {{ article.category }}
            </el-tag>
          </div>
        </div>

        <!-- 文章底部操作-->
        <div class="article-actions" v-if="showArticleActions">
          <el-button type="text" size="small" @click="handleLike(article.id)">
            <font-awesome-icon
                :icon="article.isLiked ? ['fas', 'thumbs-up'] : ['far', 'thumbs-up']"
                :class="{ active: article.isLiked }"
                class="mr-1"
            ></font-awesome-icon>
            {{ article.likeCount || 0 }}
          </el-button>
          <el-button type="text" size="small" @click="handleCollect(article.id)">
            <font-awesome-icon
                :icon="article.isCollected ? ['fas', 'star'] : ['far', 'star']"
                :class="{ active: article.isCollected }"
                class="mr-1"
            ></font-awesome-icon>
            {{ article.collectCount || 0 }}
          </el-button>
          <el-button type="text" size="small" @click="handleShare(article.id)">
            <font-awesome-icon :icon="['fas', 'share-alt']" class="mr-1"></font-awesome-icon>
            {{ article.shareCount || 0 }}
          </el-button>
        </div>
        </div>

        <!-- 文章封面图 -->
        <div class="article-cover" v-if="article.coverImage && article.coverImage !== '' && article.coverImage !== null">
          <router-link :to="`/article/${article.id || article.articleId}`">
            <img :src="article.coverImage" :alt="article.title" class="cover-image" />
          </router-link>
        </div>
      </div>
    </div>

    <!-- 分页组件 -->
    <div class="pagination-container" v-if="showPagination && total > 0">
      <el-pagination
          v-bind:current-page="currentPage"
          v-bind:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script setup>
import {defineProps} from 'vue'
import {useRouter} from 'vue-router'
import {formatRelativeTime} from '../../utils/date/index.js'

const router = useRouter()

// 定义组件属性
const props = defineProps({
  // 文章数据列表
  articles: {
    type: Array,
    default: () => []
  },
  // 列表标题
  title: {
    type: String,
    default: '最新文章'
  },
  // 总数
  total: {
    type: Number,
    default: 0
  },
  // 当前页码
  currentPage: {
    type: Number,
    default: 1
  },
  // 每页大小
  pageSize: {
    type: Number,
    default: 10
  },
  // 是否显示加载状态
  loading: {
    type: Boolean,
    default: false
  },
  // 是否显示作者头像
  showAuthorAvatar: {
    type: Boolean,
    default: true
  },
  // 是否显示文章操作按钮
  showArticleActions: {
    type: Boolean,
    default: true
  },
  // 是否显示列表操作
  showActions: {
    type: Boolean,
    default: true
  },
  // 是否显示分页
  showPagination: {
    type: Boolean,
    default: true
  },
  // 标签效果
  tagEffect: {
    type: String,
    default: 'plain',
    validator: (value) => ['plain', 'dark', 'light'].includes(value)
  }
})

// 定义事件
const emit = defineEmits([
  'refresh',
  'page-change',
  'size-change',
  'article-click',
  'like',
  'collect',
  'share'
])

// 默认头像
const defaultAvatar = ''

// 处理页码变化
const handleCurrentChange = (val) => {
  emit('page-change', val)
}

// 处理每页大小变化
const handleSizeChange = (val) => {
  emit('size-change', val)
}

// 处理点赞
const handleLike = (articleId) => {
  emit('like', articleId)
}

// 处理收藏
const handleCollect = (articleId) => {
  emit('collect', articleId)
}

// 处理分享
const handleShare = (articleId) => {
  emit('share', articleId)
}
</script>

<style scoped>
.article-list {
  background-color: var(--card-background);
  border-radius: var(--border-radius-lg);
  padding: 20px;
  box-shadow: var(--shadow-md);
  border: 1px solid var(--border-color);
}

.list-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 2px solid var(--border-color);
}

.list-title {
  margin: 0;
  font-size: 22px;
  font-weight: 600;
  color: var(--text-color);
}

.list-actions {
  display: flex;
  gap: 12px;
}

.articles-container {
  margin-bottom: 20px;
}

.loading-state {
  padding: 24px 0;
}

.empty-state {
  padding: 60px 24px;
  text-align: center;
  background-color: var(--empty-background);
  border-radius: var(--border-radius-md);
  margin: 24px 0;
}

.article-item {
  padding: 24px;
  margin-bottom: 24px;
  border-radius: var(--border-radius-lg);
  background-color: var(--card-background);
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border-color);
  position: relative;
  display: flex;
  gap: 28px;
  align-items: flex-start;
  transition: all 0.3s ease;
  min-height: 180px;
  max-height: 280px;
  overflow: hidden;
}

.article-content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.article-cover {
  flex-shrink: 0;
  max-width: 280px;
  max-height: 180px;
  border-radius: var(--border-radius-md);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
  transition: all 0.3s ease;
  background-color: #f0f0f0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.article-item:hover .article-cover {
  box-shadow: var(--shadow-md);
}

.cover-image {
  max-height: 180px;
  max-width: 250px;
  object-fit: contain;
  transition: transform 0.3s ease;
}

.article-item:hover .cover-image {
  transform: scale(1.05);
}

.article-item:hover {
  box-shadow: var(--shadow-md);
  border-color: var(--border-color);
}

.article-item::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 4px;
  border-radius: var(--border-radius-lg) 0 0 var(--border-radius-lg);
}

.article-item:last-child {
  margin-bottom: 0;
}

.article-title {
  margin: 0 0 16px 0;
  font-size: 20px;
  font-weight: 600;
  line-height: 1.4;
  transition: var(--transition-all);
  padding-left: 12px;
  border-left: 3px solid transparent;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  max-height: 56px;
}

.title-link {
  color: var(--text-color);
  text-decoration: none;
  transition: var(--transition-colors);
  display: block;
}

.article-item:hover .article-title {
  border-left-color: var(--primary-color);
}

.article-item:hover .title-link {
  color: var(--primary-color);
}

.article-summary {
  margin: 0 0 20px 0;
  font-size: 14px;
  color: var(--text-secondary-color);
  line-height: 1.6;
  display: -webkit-box;
  line-clamp: 3;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  padding-left: 12px;
  flex-shrink: 0;
}

.article-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  font-size: 14px;
  color: var(--text-secondary-color);
  padding-left: 12px;
}

.author-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.author-link {
  display: flex;
  align-items: center;
  gap: 10px;
}

.author-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
  transition: var(--transition-all);
}

.article-item:hover .author-avatar {
  transform: scale(1.1);
  box-shadow: var(--shadow-md);
}

.author-name {
  color: var(--text-color);
  transition: var(--transition-colors);
  line-height: 32px;
}

.article-item:hover .author-name {
  color: var(--primary-color);
}

.mr-1 {
  margin-right: 4px;
}

.publish-time,
.view-count,
.comment-count {
  display: flex;
  align-items: center;
  gap: 6px;
  transition: var(--transition-colors);
}

.article-item:hover .publish-time,
.article-item:hover .view-count,
.article-item:hover .comment-count {
  color: var(--text-color);
}

.category-tag {
  margin-left: auto;
}

.article-actions {
  display: flex;
  gap: 24px;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid var(--border-color);
  padding-left: 12px;
}

.article-actions .el-button {
  color: var(--text-secondary-color);
  padding: 0;
  min-width: auto;
  font-size: 14px;
  font-weight: 500;
  transition: var(--transition-all);
}

.article-actions .el-button:hover {
  color: var(--primary-color);
  transform: translateY(-2px);
}

.article-actions i.active {
  color: var(--primary-color);
}

.pagination-container {
  margin-top: 32px;
  display: flex;
  justify-content: center;
  padding: 24px 0 0;
  border-top: 1px solid var(--border-color);
}
@media (max-width: 767px) {
  .article-list {
    padding: 20px;
  }

  .list-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 20px;
  }

  .list-title {
    font-size: 20px;
  }

  .article-item {
    padding: 20px;
    margin-bottom: 16px;
    flex-direction: column;
    gap: 16px;
  }

  .article-item.has-cover {
    flex-direction: row;
    align-items: flex-start;
  }

  .article-cover {
    width: 120px;
    height: 80px;
  }

  .article-content {
    flex: 1;
  }

  .article-title {
    font-size: 18px;
    padding-left: 10px;
  }

  .article-summary {
    font-size: 14px;
    padding-left: 10px;
  }

  .article-meta {
    flex-wrap: wrap;
    gap: 12px;
    padding-left: 10px;
  }

  .category-tag {
    margin-left: 0;
    margin-top: 8px;
  }

  .article-actions {
    gap: 20px;
    padding-left: 10px;
    margin-top: 16px;
    padding-top: 16px;
  }
}
@media (max-width: 480px) {
  .article-list {
    padding: 16px;
    border-radius: var(--border-radius-md);
  }

  .article-item {
    padding: 16px;
    margin-bottom: 12px;
    border-radius: var(--border-radius-md);
  }

  .article-title {
    font-size: 16px;
    margin-bottom: 12px;
  }

  .article-summary {
    font-size: 13px;
    margin-bottom: 16px;
    line-clamp: 2;
    -webkit-line-clamp: 2;
  }

  .article-meta {
    font-size: 13px;
    gap: 10px;
  }

  .article-actions {
    gap: 16px;
    font-size: 13px;
  }

  .author-avatar {
    width: 28px;
    height: 28px;
  }
}
</style>
