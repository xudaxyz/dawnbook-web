<template>
  <div class="user-detail-page">
    <!-- 头部组件 -->
    <Header/>

    <!-- 中间正文区域 -->
    <main class="user-detail-main">
      <div class="profile-container">
        <!-- 顶部个人资料区域 -->
        <div class="profile-header">
          <el-card class="profile-card" shadow="hover">
            <div class="profile-content-wrapper">
              <!-- 左侧个人资料 -->
              <div class="profile-main-info">
                <!-- 头像 -->
                <div class="avatar-wrapper">
                  <img
                      :src="userInfo.avatar || 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'"
                      alt="用户头像"
                      class="profile-avatar"
                  />
                </div>

                <!-- 基本信息 -->
                <div class="basic-info">
                  <h1 class="username">{{ userInfo.nickname || '用户' }}</h1>

                  <!-- 性别和个人简介-->
                  <div class="bio-gender">
                    <div class="user-gender" v-if="userInfo.gender && userInfo.gender !== 'unknown'">
                      <font-awesome-icon :icon="getGenderIcon(userInfo.gender)" class="gender-icon"
                                         :style="getGenderIconStyle(userInfo.gender)"></font-awesome-icon>
                    </div>
                    <p class="user-bio">{{ userInfo.profile || '这个人很懒,还没有设置个人简介' }}</p>
                  </div>

                  <!-- 仅显示邮箱 -->
                  <div class="email-info">
                    <span class="email-label">邮箱: </span>
                    <span class="email-value">{{ userInfo.email || '未绑定邮箱' }}</span>
                  </div>
                </div>
              </div>

              <!-- 右侧操作按钮 -->
              <div class="profile-actions">
                <el-button
                    type="success"
                    @click="handleFollow"
                    class="follow-btn"
                    :loading="followLoading"
                >
                  {{ isFollowing ? '已关注' : '关注' }}
                </el-button>
              </div>
            </div>

            <!-- 用户数据统计 -->
            <div class="user-stats">
              <div class="stat-item">
                <span class="stat-value">{{ userInfo.articleCount || 0 }}</span>
                <span class="stat-label">文章</span>
              </div>
              <div class="stat-item">
                <span class="stat-value">{{ userInfo.followCount || 0 }}</span>
                <span class="stat-label">关注</span>
              </div>
              <div class="stat-item">
                <span class="stat-value">{{ userInfo.fansCount || 0 }}</span>
                <span class="stat-label">粉丝</span>
              </div>
              <div class="stat-item">
                <span class="stat-value">{{ userInfo.collectCount || 0 }}</span>
                <span class="stat-label">收藏</span>
              </div>
            </div>
          </el-card>
        </div>

        <!-- 主体内容区域 - 文章和收藏等 -->
        <div class="profile-content">
          <el-tabs v-model="activeTab" @tab-change="handleTabChange" class="profile-tabs">
            <el-tab-pane label="TA的文章">
              <div class="articles-section">
                <div class="articles-container">
                  <el-empty v-if="articles.length === 0" description="暂无文章"/>

                  <el-card
                      v-for="article in articles"
                      :key="article.articleId || article.id"
                      class="article-item"
                      shadow="hover"
                  >
                    <div class="article-header">
                      <h3 class="article-title">{{ article.title }}</h3>
                    </div>

                    <div class="article-meta">
                      <span class="meta-item">
                        <font-awesome-icon :icon="['fas', 'calendar-alt']"></font-awesome-icon>
                        {{ formatDate(article.createTime) }}
                      </span>
                      <span class="meta-item">
                        <font-awesome-icon :icon="['fas', 'eye']"></font-awesome-icon>
                        {{ article.viewCount || 0 }} 阅读
                      </span>
                      <span class="meta-item">
                        <font-awesome-icon :icon="['fas', 'comment-dots']"></font-awesome-icon>
                        {{ article.commentCount || 0 }} 评论
                      </span>
                    </div>

                    <div class="article-summary" v-if="article.summary">
                      {{ article.summary }}
                    </div>
                    <div class="article-summary" v-else>
                      暂无摘要
                    </div>

                    <div class="article-actions">
                      <el-button
                          type="text"
                          link
                          @click="goToArticle(article.articleId || article.id)"
                      >
                        <font-awesome-icon :icon="['fas', 'eye']"></font-awesome-icon>
                        查看
                      </el-button>
                    </div>
                  </el-card>
                </div>

                <!-- 文章列表分页 -->
                <div class="pagination-container" v-if="articlesTotal > 0">
                  <el-pagination
                      v-model:current-page="articlesPage"
                      v-model:page-size="articlesPageSize"
                      :page-sizes="[5, 10, 20, 50]"
                      layout="total, sizes, prev, pager, next, jumper"
                      :total="articlesTotal"
                      @size-change="handleArticlesSizeChange"
                      @current-change="handleArticlesCurrentChange"
                  />
                </div>
              </div>
            </el-tab-pane>

            <el-tab-pane label="TA的收藏">
              <div class="collections-section">
                <div class="collections-container">
                  <el-empty v-if="collections.length === 0" description="暂无收藏文章"/>

                  <el-card
                      v-for="article in collections"
                      :key="article.id"
                      class="collection-item"
                      shadow="hover"
                  >
                    <div class="collection-header">
                      <h3 class="collection-title">{{ article.title }}</h3>
                    </div>

                    <div class="collection-meta">
                      <span class="meta-item">
                        <font-awesome-icon :icon="['fas', 'calendar']"></font-awesome-icon>
                        {{ formatDate(article.createTime) }}
                      </span>
                      <span class="meta-item">
                        <font-awesome-icon :icon="['fas', 'eye']"></font-awesome-icon>
                        {{ article.viewCount || 0 }} 阅读
                      </span>
                    </div>

                    <div class="collection-summary" v-if="article.summary">
                      {{ article.summary }}
                    </div>

                    <div class="collection-actions">
                      <el-button
                          type="success"
                          link
                          @click="goToArticle(article.id)"
                      >
                        <font-awesome-icon :icon="['fas', 'eye']"></font-awesome-icon>
                        查看
                      </el-button>
                    </div>
                  </el-card>
                </div>

                <!-- 收藏列表分页 -->
                <div class="pagination-container" v-if="collectionsTotal > 0">
                  <el-pagination
                      v-model:current-page="collectionsPage"
                      v-model:page-size="collectionsPageSize"
                      :page-sizes="[5, 10, 20, 50]"
                      layout="total, sizes, prev, pager, next, jumper"
                      :total="collectionsTotal"
                      @size-change="handleCollectionsSizeChange"
                      @current-change="handleCollectionsCurrentChange"
                  />
                </div>
              </div>
            </el-tab-pane>
          </el-tabs>
        </div>
      </div>
    </main>

    <!-- 底部组件 -->
    <Footer/>
  </div>
</template>

<script setup>
import {ref, reactive, onMounted, watch} from 'vue'
import {useRouter, useRoute} from 'vue-router'
import {ElMessage} from 'element-plus'
import Header from '../../components/common/Header.vue'
import Footer from '../../components/common/Footer.vue'
import {userApi, articleApi, articleCollectionApi} from '@/api/index.js'
import {formatDate} from '@/utils/date/index.js'

const router = useRouter()
const route = useRoute()

// 用户信息
const userInfo = reactive({})
const loading = ref(false)
const followLoading = ref(false)
const isFollowing = ref(false)

// 标签页状态
const activeTab = ref('0')

// 文章相关数据
const articles = ref([])
const articlesTotal = ref(0)
const articlesPage = ref(1)
const articlesPageSize = ref(5)

// 收藏相关数据
const collections = ref([])
const collectionsTotal = ref(0)
const collectionsPage = ref(1)
const collectionsPageSize = ref(5)

// 根据性别获取图标名称
const getGenderIcon = (gender) => {
  switch (gender) {
    case 1:
      return ['fas', 'mars']
    case 2:
      return ['fas', 'venus']
    default:
      return null
  }
}

// 根据性别获取图标样式
const getGenderIconStyle = (gender) => {
  switch (gender) {
    case 1:
      return {color: '#409eff'} // 蓝色
    case 2:
      return {color: '#df1947'} // 红色
    default:
      return {}
  }
}

// 获取用户信息
const getUserInfo = async () => {
  loading.value = true
  try {
    const userId = route.params.id
    const response = await userApi.getUserInfo(userId)
    if (response.code === 200) {
      Object.assign(userInfo, response.data)
      // 根据当前选中的选项卡加载对应的数据
      if (activeTab.value === '0') {
        // 文章
        await loadUserArticles(userId, articlesPage.value, articlesPageSize.value)
      } else if (activeTab.value === '1') {
        // 收藏
        await loadUserCollections(userId, collectionsPage.value, collectionsPageSize.value)
      }
    } else {

      ElMessage.error(response.message || '获取用户信息失败')
    }
  } catch (error) {
    ElMessage.error('用户信息不存在')
  } finally {
    loading.value = false
  }
}

// 获取用户文章列表
const loadUserArticles = async (userId, page, size) => {
  try {
    const response = await articleApi.getUserArticles(userId, {
      pageNum: page,
      pageSize: size,
      statusList: [2], // 只显示已发布的文章
      keyword: '',
      isRecycled: false
    })
    if (response.code === 200) {
      articles.value = response.data.record || []
      articlesTotal.value = response.data.total || 0
    } else {
      ElMessage.error(response.message || '获取文章列表失败')
    }
  } catch (error) {
    ElMessage.error('获取文章列表失败')
  }
}

// 获取用户收藏文章列表
const loadUserCollections = async (userId, page, size) => {
  try {
    const response = await articleCollectionApi.getUserCollectedArticles(page, size, userId)
    if (response.code === 200) {
      collections.value = response.data.record || []
      collectionsTotal.value = response.data.total || 0
    } else {
      ElMessage.error(response.message || '获取收藏列表失败')
    }
  } catch (error) {
    ElMessage.error('获取收藏列表失败')
  }
}

// 处理关注
const handleFollow = async () => {
  followLoading.value = true
  try {
    const userId = route.params.id
    const response = await userApi.followUser(userId)
    if (response.code === 200) {
      isFollowing.value = !isFollowing.value
      // 更新用户关注数
      if (userInfo.value) {
        if (isFollowing.value) {
          userInfo.value.followCount = (userInfo.value.followCount || 0) + 1
        } else {
          userInfo.value.followCount = Math.max(0, (userInfo.value.followCount || 0) - 1)
        }
      }
      ElMessage.success(isFollowing.value ? '关注成功' : '取消关注成功')
    } else {
      ElMessage.error(response.message || '操作失败')
    }
  } catch (error) {
    ElMessage.error('操作失败')
  } finally {
    followLoading.value = false
  }
}

// 跳转到文章详情页
const goToArticle = (articleId) => {
  router.push(`/article/${articleId}`)
}

// 处理标签页变化, 加载对应内容
const handleTabChange = async (tabName) => {
  activeTab.value = tabName
  const userId = route.params.id
  if (tabName === '0') {
    // 文章
    await loadUserArticles(userId, articlesPage.value, articlesPageSize.value)
  } else if (tabName === '1') {
    // 收藏
    await loadUserCollections(userId, collectionsPage.value, collectionsPageSize.value)
  }
}

// 文章列表分页处理
const handleArticlesSizeChange = (size) => {
  articlesPageSize.value = size
  articlesPage.value = 1
  loadUserArticles(route.params.id, articlesPage.value, articlesPageSize.value)
}

const handleArticlesCurrentChange = (current) => {
  articlesPage.value = current
  loadUserArticles(route.params.id, articlesPage.value, articlesPageSize.value)
}

// 收藏列表分页处理
const handleCollectionsSizeChange = (size) => {
  collectionsPageSize.value = size
  collectionsPage.value = 1
  loadUserCollections(route.params.id, collectionsPage.value, collectionsPageSize.value)
}

const handleCollectionsCurrentChange = (current) => {
  collectionsPage.value = current
  loadUserCollections(route.params.id, collectionsPage.value, collectionsPageSize.value)
}

// 组件挂载时加载数据
onMounted(async () => {
  await getUserInfo()
})

// 监听路由参数变化
watch(
    () => route.params.id,
    (newId) => {
      if (newId) {
        articlesPage.value = 1
        collectionsPage.value = 1
        getUserInfo()
      }
    }
)
</script>

<style scoped>
/* 隐藏左右侧边栏, 只显示中间内容区 */
.user-detail-page :deep(.left-sidebar),
.user-detail-page :deep(.right-sidebar) {
  display: none !important;
}

/* 调整中间内容区为100%宽度 */
.user-detail-page :deep(.main-content) {
  grid-template-columns: 1fr !important;
  gap: 0 !important;
  background-color: var(--background-color);
}

.profile-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 30px 60px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  min-height: calc(100vh - 100px);
  background-color: var(--background-color);
}

.profile-header {
  margin-bottom: 24px;
}

.profile-card {
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-lg);
  box-shadow: var(--shadow-md);
  overflow: hidden;
  background-color: var(--card-background);
}

.profile-content-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
  padding: 20px;
}

.profile-main-info {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  flex: 1;
}

.avatar-wrapper {
  position: relative;
  width: 80px;
  height: 80px;
  flex-shrink: 0;
}

.profile-avatar {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.12);
}

.profile-avatar:hover {
  transform: scale(1.02);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
}

.basic-info {
  flex: 1;
  min-width: 0;
}

.username {
  margin: 0 0 8px 0;
  font-size: 22px;
  font-weight: 600;
  color: var(--text-color);
  letter-spacing: -0.2px;
  line-height: 1.2;
}

.bio-gender {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-bottom: 8px;
  flex-wrap: wrap;
}

.user-gender {
  font-size: 14px;
  margin-top: 1px;
  flex-shrink: 0;
}

.gender-icon {
  transition: transform 0.3s ease;
  font-size: 14px;
}

.user-gender:hover .gender-icon {
  transform: scale(1.05);
}

.user-bio {
  margin: 0;
  font-size: 13px;
  color: var(--text-secondary-color);
  line-height: 1.5;
  flex: 1;
  min-width: 0;
  word-break: break-word;
}

/* 仅显示邮箱 */
.email-info {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  margin-top: 8px;
}

.email-label {
  color: var(--text-secondary-color);
  font-weight: 500;
}

.email-value {
  color: var(--text-color);
  font-weight: 400;
  word-break: break-all;
}

.profile-actions {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.follow-btn {
  border-radius: 6px;
  padding: 8px 20px;
  font-size: 14px;
  font-weight: 500;
  border: none;
  transition: all 0.3s ease;
}

.follow-btn:hover {
  background-color: #26d30e;
  transform: translateY(-1px);
}

.user-stats {
  display: flex;
  gap: 40px;
  align-items: center;
  padding: 20px 30px;
  border-top: 1px solid var(--border-color);
  background-color: var(--card-background);
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  transition: var(--transition-colors);
  flex: 1;
}

.stat-item:hover {
  color: var(--primary-color);
}

.stat-value {
  font-size: 22px;
  font-weight: 700;
  color: var(--text-color);
  margin-bottom: 6px;
}

.stat-label {
  font-size: 14px;
  color: var(--text-secondary-color);
  font-weight: 400;
}

.profile-content {
  margin-top: 0;
}

.profile-tabs :deep(.el-tabs) {
  --el-tabs-header-height: 56px;
  --el-tabs-header-padding: 0;
  --el-tabs-border-color: transparent;
  --el-tabs-header-bottom-border-color: var(--border-color);
  --el-tabs-item-color: var(--text-secondary-color);
  --el-tabs-item-hover-color: var(--primary-color);
  --el-tabs-item-active-color: var(--primary-color);
  --el-tabs-active-bar-color: var(--primary-color);
  background-color: var(--card-background);
  border-radius: var(--border-radius-md);
  box-shadow: var(--shadow-md);
}

.profile-tabs :deep(.el-tabs__nav-wrap) {
  margin-bottom: 0;
  background-color: transparent;
  padding: 0 30px;
  border-radius: var(--border-radius-md) var(--border-radius-md) 0 0;
}

.profile-tabs :deep(.el-tabs__content) {
  background-color: transparent;
  border-radius: 0 0 var(--border-radius-md) var(--border-radius-md);
  padding: 30px;
  box-shadow: none;
  min-height: 300px;
}

.profile-tabs :deep(.el-tabs__nav) {
  border-bottom: 1px solid var(--border-color);
  background-color: transparent;
}

.profile-tabs :deep(.el-tabs__item) {
  font-size: 15px;
  font-weight: 500;
  color: var(--text-secondary-color);
  padding: 12px 24px;
  transition: var(--transition-colors);
}

.profile-tabs :deep(.el-tabs__item:hover) {
  color: var(--primary-color);
}

.profile-tabs :deep(.el-tabs__item.is-active) {
  color: var(--primary-color);
  font-weight: 600;
}

.profile-tabs :deep(.el-tabs__active-bar) {
  background-color: var(--primary-color);
  height: 3px;
  border-radius: 2px;
  transition: var(--transition-all);
}

.articles-section,
.collections-section {
  padding: 0;
}

.articles-container,
.collections-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.article-item,
.collection-item {
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-md);
  overflow: hidden;
  transition: var(--transition-all);
  background-color: var(--card-background);
  box-shadow: var(--shadow-sm);
}

.article-item:hover,
.collection-item:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
  border-color: var(--primary-color);
}

.article-header,
.collection-header {
  margin-bottom: 12px;
}

.article-title,
.collection-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-color);
  margin: 0;
  line-height: 1.5;
  transition: var(--transition-colors);
  word-break: break-word;
}

.article-title:hover,
.collection-title:hover {
  color: var(--primary-color);
}

.article-meta,
.collection-meta {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-bottom: 12px;
  color: var(--text-secondary-color);
  font-size: 13px;
  flex-wrap: wrap;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 8px;
  transition: var(--transition-colors);
}

.meta-item:hover {
  color: var(--primary-color);
}

.article-summary,
.collection-summary {
  color: var(--text-secondary-color);
  font-size: 14px;
  line-height: 1.6;
  margin-bottom: 16px;
  display: -webkit-box;
  line-clamp: 2;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  word-break: break-word;
}

.article-actions,
.collection-actions {
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--border-color);
}

/* 分页容器样式 */
.pagination-container {
  margin-top: 24px;
  display: flex;
  justify-content: center;
  padding: 16px 0;
  border-top: 1px solid var(--border-color);
  background-color: var(--card-background);
}

.profile-tabs :deep(.el-pagination) {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
}

.profile-tabs :deep(.el-pagination__sizes) {
  margin-right: 8px;
}

.profile-tabs :deep(.el-pagination__jump) {
  margin-left: 8px;
}

.profile-tabs :deep(.el-pagination__total) {
  font-size: 14px;
  color: #606266;
}

:deep(.el-button--primary) {
  background-color: #667eea;
  border: none;
  border-radius: 6px;
  padding: 8px 16px;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.2);
}

:deep(.el-button--primary:hover) {
  background-color: #5c6bc0;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

:deep(.el-button--primary.plain) {
  background-color: transparent;
  border: 1px solid #667eea;
  color: #667eea;
  box-shadow: none;
}

:deep(.el-button--primary.plain:hover) {
  background-color: rgba(102, 126, 234, 0.05);
  transform: translateY(-1px);
}

:deep(.el-button--text) {
  color: #667eea;
  font-weight: 500;
  transition: all 0.3s ease;
}

:deep(.el-button--text:hover) {
  color: #5c6bc0;
}

@media (max-width: 768px) {
  .profile-container {
    padding: 20px;
    background-color: #ffffff;
  }

  .profile-content-wrapper {
    flex-direction: column;
    gap: 20px;
    padding: 20px;
  }

  .profile-main-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .avatar-wrapper {
    width: 100px;
    height: 100px;
  }

  .username {
    font-size: 22px;
  }

  .bio-gender {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .user-bio {
    font-size: 14px;
    max-width: 100%;
  }

  .profile-actions {
    width: 100%;
  }

  .follow-btn {
    width: 100%;
    justify-content: center;
  }

  .user-stats {
    gap: 20px;
    padding: 16px 20px;
    justify-content: space-around;
  }

  .stat-value {
    font-size: 18px;
  }

  .stat-label {
    font-size: 13px;
  }

  .profile-tabs :deep(.el-tabs__nav-wrap) {
    padding: 0 20px;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }

  .profile-tabs :deep(.el-tabs__content) {
    padding: 20px;
  }

  .profile-tabs :deep(.el-tabs__item) {
    font-size: 14px;
    padding: 12px 16px;
    white-space: nowrap;
  }

  .article-meta,
  .collection-meta {
    gap: 16px;
    font-size: 12px;
  }

  .article-actions,
  .collection-actions {
    flex-wrap: wrap;
    justify-content: flex-start;
    gap: 12px;
  }
}

@media (max-width: 480px) {
  .profile-container {
    padding: 15px;
  }

  .profile-content-wrapper {
    padding: 16px;
  }

  .detailed-info {
    padding: 16px;
  }

  .info-row {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    margin-bottom: 16px;
  }

  .info-label {
    min-width: auto;
  }

  .profile-tabs :deep(.el-tabs__content) {
    padding: 16px;
  }
}
</style>