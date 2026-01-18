<template>
  <MainLayout class="my-articles-layout">
    <div class="my-articles-container">
      <!-- 顶部标题和操作区 -->
      <div class="page-header">
        <h1 class="page-title">我的创作</h1>
        <el-button
            type="primary"
            @click="createArticle"
            class="create-btn"
        >
          <font-awesome-icon :icon="['fas', 'pen-to-square']"></font-awesome-icon>
          发布文章
        </el-button>
      </div>

      <!-- 筛选和搜索-->
      <div class="article-filter">
        <el-card class="filter-card" shadow="never">
          <!-- 状态标签页和搜索栏 -->
          <div class="filter-header">
            <!-- 状态标签页 -->
            <el-tabs v-model="activeTab" @tab-change="handleTabChange" class="status-tabs">
              <el-tab-pane label="全部创作" name="全部创作"></el-tab-pane>
              <el-tab-pane label="已发布" name="已发布"></el-tab-pane>
              <el-tab-pane label="已下架" name="已下架"></el-tab-pane>
              <el-tab-pane label="草稿箱" name="草稿箱"></el-tab-pane>
              <el-tab-pane label="回收站" name="回收站"></el-tab-pane>
            </el-tabs>

            <!-- 搜索-->
            <div class="search-container">
              <el-input
                  v-model="searchQuery"
                  placeholder="搜索创作标题或内容"
                  clearable
                  @keyup.enter="handleSearch"
                  class="search-input"
              >
                <template #append>
                  <el-button type="primary" @click="handleSearch">
                    搜索
                  </el-button>
                </template>
              </el-input>
            </div>
          </div>
        </el-card>
      </div>

      <!-- 文章列表 -->
      <div class="article-list">
        <el-empty v-if="articles.length === 0" description="暂无创作" class="empty-articles"/>

        <el-card
            v-for="article in articles"
            :key="article.articleId"
            class="article-item"
            shadow="hover"
        >
          <div class="article-header">
            <h3 class="article-title">{{ article.title }}</h3>
            <div class="article-status" :class="getStatusClass(article.status)">
              {{ getStatusText(article.status) }}
            </div>
          </div>

          <div class="article-meta">
            <span class="meta-item">
              <font-awesome-icon :icon="['fas', 'calendar-alt']" class="meta-icon"></font-awesome-icon>
              {{ formatDate(article.createTime) }}
            </span>
            <span class="meta-item">
              <font-awesome-icon :icon="['fas', 'eye']" class="meta-icon"></font-awesome-icon>
              {{ article.viewCount || 0 }} 阅读
            </span>
            <span class="meta-item">
              <font-awesome-icon :icon="['fas', 'comment-dots']" class="meta-icon"></font-awesome-icon>
              {{ article.commentCount || 0 }} 评论
            </span>
            <span class="meta-item" v-if="article.category">
              <el-tag size="small" effect="light">{{ article.category }}</el-tag>
            </span>
          </div>

          <div class="article-summary" v-if="article.summary">
            {{ article.summary }}
          </div>
          <div class="article-summary" v-else>
            暂无简介
          </div>

          <div class="article-actions">
            <el-button
                type="success"
                link
                @click="viewArticle(article.id)"
                class="action-btn view-btn"
            >
              <font-awesome-icon :icon="['fas', 'eye']" class="btn-icon"></font-awesome-icon>
              查看
            </el-button>
            <el-button
                type="primary"
                link
                @click="editArticle(article.id)"
                class="action-btn edit-btn"
            >
              <font-awesome-icon :icon="['fas', 'pen-to-square']" class="btn-icon"></font-awesome-icon>
              编辑
            </el-button>
            <!-- 根据当前标签页显示不同的操作按钮 -->
            <template v-if="activeTab === '回收站'">
              <el-button
                  type="info"
                  link
                  @click="restoreArticle(article.id)"
                  class="action-btn restore-btn"
              >
                <font-awesome-icon :icon="['fas', 'rotate-left']" class="btn-icon"></font-awesome-icon>
                恢复
              </el-button>
              <el-button
                  type="danger"
                  link
                  @click="permanentlyDeleteArticle(article.id)"
                  class="action-btn delete-btn"
              >
                <font-awesome-icon :icon="['fas', 'trash-can']" class="btn-icon"></font-awesome-icon>
                彻底删除
              </el-button>
            </template>
            <template v-else>
              <el-button
                  type="danger"
                  link
                  @click="deleteArticle(article.id)"
                  class="action-btn delete-btn"
              >
                <font-awesome-icon :icon="['fas', 'trash']" class="btn-icon"></font-awesome-icon>
                删除
              </el-button>
            </template>
          </div>
        </el-card>
      </div>

      <!-- 分页 -->
      <div class="pagination" v-if="articles.length > 0">
        <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[10, 20, 50]"
            layout="total, sizes, prev, pager, next, jumper"
            :total="total"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            background
        />
      </div>
    </div>
  </MainLayout>
</template>

<script setup>
import {ref, reactive, onMounted} from 'vue'
import {useRouter} from 'vue-router'
import {ElMessage, ElMessageBox} from 'element-plus'

import {articleApi} from '@/api/index.js'
import { useAuthStore } from '@/stores/auth.js'
import { useLayoutStore } from '@/stores/layoutState.js'
import MainLayout from '../../components/layout/MainLayout.vue'
import {formatDate} from '@/utils/date/index.js'

const router = useRouter()
// 使用layout store管理选项卡状态
const layoutStore = useLayoutStore()
// 从layout store中读取选项卡状态, 确保组件初始化时就有正确的状态
const activeTab = ref(layoutStore.myArticlesActiveTab)
const searchQuery = ref('')
const articles = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 获取当前登录用户信息
const authStore = useAuthStore()

// 获取文章列表
const getArticles = async () => {
  try {
    // 检查用户是否已登录
    if (!authStore.isLoggedIn || !authStore.userInfo || !authStore.userInfo.id) {
      ElMessage.error('用户未登录')
      return
    }

    // 根据标签获取对应的状态
    let statusList = null
    let isRecycled = false
    if (activeTab.value === '已发布') {
      statusList = [2] // 2: 已发布
    } else if (activeTab.value === '已下架') {
      statusList = [3] // 3: 已下架
    } else if (activeTab.value === '草稿箱') {
      statusList = [0] // 0: 草稿
    } else if (activeTab.value === '全部创作') {
      statusList = [0, 1, 2, 3] // 0: 草稿, 1: 待审核, 2: 已发布, 3: 下架
    } else if (activeTab.value === '回收站') {
      statusList = [4] // 4: 回收站
    }

    // 调用后端 API 获取文章列表 - 传递当前登录用户的ID、状态、搜索关键词和分页参数
    const response = await articleApi.getUserArticles(authStore.userInfo.id, {
      pageNum: currentPage.value,
      pageSize: pageSize.value,
      statusList: statusList,
      keyword: searchQuery.value,
      isRecycled: isRecycled
    })

    if (response.code === 200) {
      articles.value = response.data.record || []
      total.value = response.data.total || 0
    } else {
      ElMessage.error(response.message || '获取文章列表失败')
    }
  } catch (error) {
    ElMessage.error('获取文章列表失败' + error.message)
  }
}

// 发布新文章
const createArticle = () => {
  router.push('/article/edit')
}

// 编辑文章
const editArticle = (id) => {
  router.push(`/article/edit?id=${id}`)
}

// 查看文章
const viewArticle = (id) => {
  router.push(`/article/${id}`)
}

// 预览文章
const previewArticle = (id) => {
  router.push(`/article/preview/${id}`)
}

// 删除文章(逻辑删除, 移至回收站)
const deleteArticle = (id) => {
  ElMessageBox.confirm('确定要删除这篇文章吗？删除后将移至回收站', '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const response = await articleApi.deleteArticle(id)

      if (response.code === 200) {
        // 重新加载最新的文章列表, 确保数据一致
        await getArticles()
        ElMessage.success('文章已删除至回收站')
      } else {
        ElMessage.error(response.message || '删除文章失败')
      }
    } catch (error) {
      ElMessage.error('删除文章失败' + error.message)
    }
  }).catch(() => {
    // 取消删除
  })
}

// 恢复文章(从回收站恢复)
const restoreArticle = (id) => {
  ElMessageBox.confirm('确定要恢复这篇文章吗?', '恢复确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'info'
  }).then(async () => {
    try {
      // 调用后端 API 恢复文章
      const response = await articleApi.restoreArticle(id)

      if (response.code === 200) {
        // 重新加载最新的文章列表, 确保数据一致
        await getArticles()
        ElMessage.success('文章已恢复')
      } else {
        ElMessage.error(response.message || '恢复文章失败')
      }
    } catch (error) {
      ElMessage.error('恢复文章失败' + error.message)
    }
  }).catch(() => {
    // 取消恢复
  })
}

// 彻底删除文章(物理删除)
const permanentlyDeleteArticle = (id) => {
  ElMessageBox.confirm('确定要彻底删除这篇文章吗？此操作不可恢复', '彻底删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'danger'
  }).then(async () => {
    try {
      // 调用后端 API 彻底删除文章
      const response = await articleApi.permanentlyDeleteArticle(id)

      if (response.code === 200) {
        // 重新加载最新的文章列表, 确保数据一致
        await getArticles()
        ElMessage.success('文章已彻底删除')
      } else {
        ElMessage.error(response.message || '彻底删除文章失败')
      }
    } catch (error) {
      ElMessage.error('彻底删除文章失败, 请联系管理员' + error.message)
    }
  }).catch(() => {
    // 取消彻底删除
  })
}

// 处理标签切换
const handleTabChange = () => {
  // 保存选项卡状态到layout store
layoutStore.setMyArticlesActiveTab(activeTab.value)
  currentPage.value = 1
  getArticles()
}

// 处理搜索
const handleSearch = () => {
  currentPage.value = 1
  getArticles()
}

// 处理分页大小变化
const handleSizeChange = (size) => {
  pageSize.value = size
  getArticles()
}

// 处理页码变化
const handleCurrentChange = (current) => {
  currentPage.value = current
  getArticles()
}

// 获取状态样式类
const getStatusClass = (status) => {
  const classMap = {
    0: 'status-draft',
    1: 'status-reviewing',
    2: 'status-published',
    3: 'status-offline',
    4: 'status-recycled'
  }
  return classMap[status] || ''
}

// 获取文章状态
const getStatusText = (status) => {
  const textMap = {
    0: '草稿箱',
    1: '审核中',
    2: '已发布',
    3: '已下架',
    4: '已删除'
  }
  return textMap[status] || '未知状态'
}

// 组件挂载时获取文章列表
onMounted(async () => {
  // 确保用户信息已加载
  const loginResult = await authStore.checkLoginStatus()

  // 只有登录后才获取文章列表
  if (authStore.isLoggedIn && authStore.userInfo && authStore.userInfo.id) {
    await getArticles()
  } else {
    ElMessage.warning('请先登录')
    // 跳转到登录页
    setTimeout(() => {
      router.push('/login')
    }, 1500)
  }
})
</script>

<style scoped>
/* 隐藏左右侧边栏, 只显示中间内容区 */
.my-articles-layout :deep(.left-sidebar),
.my-articles-layout :deep(.right-sidebar) {
  display: none !important;
}

/* 调整中间内容区为100%宽度 */
.my-articles-layout :deep(.main-content) {
  grid-template-columns: 1fr !important;
  gap: 0 !important;
  background-color: var(--background-color);
}

.my-articles-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 30px 60px;
  min-height: calc(100vh - 100px);
  background-color: var(--background-color);
}

/* 页面头部 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--border-color);
}

.page-title {
  margin: 0;
  font-size: 28px;
  font-weight: 700;
  color: var(--text-color);
  letter-spacing: -0.3px;
}

.create-btn {
  border-radius: 6px;
  padding: 10px 24px;
  font-size: 14px;
  font-weight: 500;
  background-color: var(--primary-color);
  border: none;
  transition: all 0.3s ease;
}

.create-btn:hover {
  background-color: var(--primary-color);
  opacity: 0.9;
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}

.article-filter {
  margin-bottom: 24px;
}

.filter-card {
  border: none;
  border-radius: 8px;
  background-color: var(--card-background);
  box-shadow: var(--shadow-md);
}

.filter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  padding: 20px;
}

/* 状态标签页 */
.status-tabs {
  flex: 1;
  min-width: 300px;
}

.status-tabs :deep(.el-tabs__nav) {
  border-bottom: 1px solid var(--border-color);
}

.status-tabs :deep(.el-tabs__item) {
  font-size: 15px;
  font-weight: 500;
  color: var(--text-secondary-color);
  padding: 12px 24px;
  transition: all 0.2s ease;
}

.status-tabs :deep(.el-tabs__item:hover) {
  color: #667eea;
}

.status-tabs :deep(.el-tabs__item.is-active) {
  color: #667eea;
  font-weight: 600;
}

.status-tabs :deep(.el-tabs__active-bar) {
  background-color: #667eea;
  height: 3px;
  border-radius: 2px;
}

.search-container {
  display: flex;
  align-items: center;
}

.search-input {
  width: 400px;
}

.search-input :deep(.el-input__wrapper) {
  height: 40px;
  border-radius: 20px;
  border: 1px solid var(--border-color);
  box-shadow: var(--shadow-sm);
  transition: all 0.3s ease;
  background-color: var(--card-background);
  padding: 0 16px;
}

.search-input :deep(.el-input__wrapper:hover) {
  border-color: #667eea;
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
}

.search-input :deep(.el-input__wrapper.is-focus) {
  border-color: #667eea;
  box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.2);
}

.search-input :deep(.el-input__inner) {
  height: 40px;
  line-height: 40px;
  font-size: 14px;
  color: var(--text-color);
  border: none;
  background: transparent;
}

.search-input :deep(.el-button) {
  height: 42px;
  padding: 0 24px;
  margin-left: -40px;
  border-radius: 0 20px 20px 0;
  background-color: var(--primary-color);
  color: #ffffff;
  border: none;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.3s ease;
  box-shadow: none;
}

.search-input :deep(.el-button:hover) {
  background-color: var(--primary-color);
  opacity: 0.9;
  transform: none;
  box-shadow: var(--shadow-md);
}

.search-input :deep(.el-button:active) {
  background-color: var(--primary-color);
  opacity: 0.8;
  box-shadow: var(--shadow-sm);
}

.search-input :deep(.el-input-group__append) {
  background-color: transparent;
  border: none;
  padding: 0;
}

.article-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.empty-articles {
  background-color: var(--card-background);
  border-radius: 8px;
  padding: 60px 0;
  margin-top: 20px;
}

.article-item {
  border-radius: 8px;
  border: 1px solid var(--border-color);
  box-shadow: none;
  transition: all 0.3s ease;
  overflow: hidden;
  background-color: var(--card-background);
}

.article-item:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
  border-color: var(--border-color);
}

.article-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
  gap: 20px;
}

.article-title {
  font-size: 19px;
  font-weight: 600;
  color: var(--text-color);
  flex: 1;
  margin: 0;
  line-height: 1.5;
  transition: color 0.2s ease;
}

.article-title:hover {
  color: #667eea;
}

.article-status {
  padding: 6px 14px;
  border-radius: 16px;
  font-size: 13px;
  font-weight: 500;
  align-self: center;
  transition: all 0.2s ease;
}

.status-published {
  background-color: #f0f9ff;
  color: #1890ff;
}

.status-draft {
  background-color: #f6ffed;
  color: #52c41a;
}

.status-recycled {
  background-color: #fff2e8;
  color: #fa8c16;
}

.status-reviewing {
  background-color: #fffbe6;
  color: #faad14;
}

.status-offline {
  background-color: #f5f5f5;
  color: #909399;
}

.article-meta {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-bottom: 16px;
  color: var(--text-secondary-color);
  font-size: 13px;
  flex-wrap: wrap;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 8px;
  transition: color 0.2s ease;
}

.meta-item:hover {
  color: #667eea;
}

.meta-icon {
  font-size: 12px;
  color: var(--text-tertiary-color);
  transition: color 0.2s ease;
}

.meta-item:hover .meta-icon {
  color: #667eea;
}

.article-summary {
  color: var(--text-color);
  line-height: 1.6;
  margin-bottom: 20px;
  font-size: 14px;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.article-actions {
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--border-color);
}

.action-btn {
  font-size: 13px;
  font-weight: 500;
  transition: all 0.2s ease;
  padding: 4px 0;
}

.action-btn .btn-icon {
  font-size: 12px;
  margin-right: 4px;
}

.edit-btn {
  color: #667eea;
}

.edit-btn:hover {
  color: var(--primary-color);
  opacity: 0.9;
}

.view-btn {
  color: #67c23a;
}

.view-btn:hover {
  color: var(--success-color);
  opacity: 0.9;
}

.preview-btn {
  color: #e6a23c;
}

.preview-btn:hover {
  color: #d48806;
}

.delete-btn {
  color: #f56c6c;
}

.delete-btn:hover {
  color: var(--error-color);
  opacity: 0.9;
}

.pagination {
  margin-top: 32px;
  display: flex;
  justify-content: center;
  padding: 24px 0;
  background-color: var(--card-background);
  border-radius: 8px;
  margin-bottom: 20px;
}

.pagination :deep(.el-pagination__total) {
  color: var(--text-secondary-color);
  font-size: 13px;
}

.pagination :deep(.el-pagination__sizes .el-input__wrapper) {
  border-radius: 6px;
}

@media (max-width: 768px) {
  .my-articles-container {
    padding: 20px;
    background-color: var(--background-color);
  }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
    padding-bottom: 16px;
  }

  .page-title {
    font-size: 24px;
  }

  .create-btn {
    width: 100%;
    justify-content: center;
  }

  .filter-card {
    padding: 20px;
  }

  .search-input {
    width: 100%;
  }

  .article-header {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
  }

  .article-title {
    font-size: 17px;
  }

  .article-meta {
    gap: 16px;
    font-size: 12px;
  }

  .article-actions {
    flex-wrap: wrap;
    justify-content: flex-start;
    gap: 12px;
  }

  .pagination {
    padding: 20px;
    margin-bottom: 0;
  }

  .status-tabs :deep(.el-tabs__item) {
    font-size: 14px;
    padding: 12px 16px;
  }
  
  /* 夜间模式下的标签页样式 */
  [data-theme="dark"] .status-tabs :deep(.el-tabs) {
    --el-tabs-item-color: var(--text-secondary-color);
    --el-tabs-item-active-color: var(--primary-color);
    --el-tabs-active-bar-color: var(--primary-color);
    --el-tabs-header-bottom-border-color: var(--border-color);
  }
}

@media (max-width: 480px) {
  .my-articles-container {
    padding: 15px;
  }

  .filter-card {
    padding: 16px;
  }

  .article-meta {
    gap: 12px;
  }

  .article-actions {
    gap: 10px;
  }

  .action-btn {
    font-size: 12px;
  }
}
</style>
