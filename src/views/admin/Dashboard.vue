<template>
  <div class="admin-dashboard">
    <h1 class="admin-page-title">仪表盘</h1>

    <!-- 统计卡片 -->
    <div class="dashboard-stats">
      <el-card shadow="hover" class="stat-card">
        <div class="stat-content">
          <div class="stat-info">
            <p class="stat-label">总文章数</p>
            <h3 class="stat-value">{{ stats.articleCount }}</h3>
            <p class="stat-change">
              <font-awesome-icon :icon="['fas', 'arrow-up']" class="text-success"/>
              <span class="change-value positive">+{{ stats.articleGrowth }}%</span>
              <span class="change-label">较昨天</span>
            </p>
          </div>
          <div class="stat-icon article-icon">
            <font-awesome-icon :icon="['fas', 'file-lines']"/>
          </div>
        </div>
      </el-card>

      <el-card shadow="hover" class="stat-card">
        <div class="stat-content">
          <div class="stat-info">
            <p class="stat-label">总用户数</p>
            <h3 class="stat-value">{{ stats.userCount }}</h3>
            <p class="stat-change">
              <font-awesome-icon :icon="['fas', 'arrow-up']" class="text-success"/>
              <span class="change-value positive">+{{ stats.userGrowth }}%</span>
              <span class="change-label">较昨天</span>
            </p>
          </div>
          <div class="stat-icon user-icon">
            <font-awesome-icon :icon="['fas', 'users']"/>
          </div>
        </div>
      </el-card>

      <el-card shadow="hover" class="stat-card">
        <div class="stat-content">
          <div class="stat-info">
            <p class="stat-label">总评论数</p>
            <h3 class="stat-value">{{ stats.commentCount }}</h3>
            <p class="stat-change">
              <font-awesome-icon :icon="['fas', 'arrow-up']" class="text-success"/>
              <span class="change-value positive">+{{ stats.commentGrowth }}%</span>
              <span class="change-label">较昨天</span>
            </p>
          </div>
          <div class="stat-icon comment-icon">
            <font-awesome-icon :icon="['fas', 'comments']"/>
          </div>
        </div>
      </el-card>

      <el-card shadow="hover" class="stat-card">
        <div class="stat-content">
          <div class="stat-info">
            <p class="stat-label">总点赞量</p>
            <h3 class="stat-value">{{ stats.likeCount }}</h3>
            <p class="stat-change">
              <font-awesome-icon :icon="['fas', 'arrow-down']" class="text-danger"/>
              <span class="change-value negative">{{ stats.likeGrowth }}%</span>
              <span class="change-label">较昨天</span>
            </p>
          </div>
          <div class="stat-icon like-icon">
            <font-awesome-icon :icon="['fas', 'eye']"/>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 内容区域 -->
    <div class="dashboard-content">
      <!-- 最新文章-->
      <el-card shadow="hover" class="content-card">
        <template #header>
          <div class="card-header">
            <h3>最新文章</h3>
            <el-button type="text" @click="goToArticles">查看全部</el-button>
          </div>
        </template>
        <el-table :data="latestArticles" stripe style="width: 100%">
          <el-table-column prop="title" label="标题" min-width="200">
            <template #default="scope">
              <div class="truncate-text">{{ scope.row.title }}</div>
            </template>
          </el-table-column>
          <el-table-column prop="username" label="作者" width="120"/>
          <el-table-column prop="publishTime" label="发布时间" width="180">
            <template #default="scope">
              {{ formatDate(scope.row.publishTime) }}
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="scope">
              <el-tag :type="scope.row.status === 1 ? 'success' : 'warning'">
                {{ scope.row.status === 1 ? '已发布' : '草稿' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="viewCount" label="浏览量" width="100"/>
        </el-table>
      </el-card>

      <!-- 最新用户-->
      <el-card shadow="hover" class="content-card">
        <template #header>
          <div class="card-header">
            <h3>最新用户</h3>
            <el-button type="text" @click="goToUsers">查看全部</el-button>
          </div>
        </template>
        <el-table :data="latestUsers" stripe style="width: 100%">
          <el-table-column prop="username" label="用户名" width="150"/>
          <el-table-column prop="nickname" label="用户昵称" width="150"/>
          <el-table-column prop="email" label="邮箱" min-width="180"/>
          <el-table-column prop="createTime" label="注册时间" width="150">
            <template #default="scope">
              {{ formatDate(scope.row.createTime) }}
            </template>
          </el-table-column>
          <el-table-column prop="role" label="角色" width="80">
            <template #default="scope">
              <el-tag :type="scope.row.role === 'ADMIN' ? 'primary' : 'info'">
                {{ scope.row.role === 'ADMIN' ? '管理员' : '普通用户' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="70">
            <template #default="scope">
              <el-tag :type="scope.row.status === 1 ? 'success' : 'danger'">
                {{ scope.row.status === 1 ? '启用' : '禁用' }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import {ref, onMounted} from 'vue'
import {useRouter} from 'vue-router'

import {articleApi, dashboardApi, userApi} from '@/api/index.js'
import {formatDate} from "@/utils/date/index.js";

const router = useRouter()

// 统计数据
const stats = ref({
  articleCount: 0,
  articleGrowth: 0,
  userCount: 0,
  userGrowth: 0,
  commentCount: 0,
  commentGrowth: 0,
  likeCount: 0,
  likeGrowth: 0
})

// 最新文章
const latestArticles = ref([])

// 最新用户
const latestUsers = ref([])

// 初始化数据
const initData = async () => {
  try {
    // 并行获取所有数据, 提高性能
    const [dashboardStats, articleList, userList] = await Promise.all([
      // 获取仪表盘统计数据
      dashboardApi.getDashboardStats(),
      // 获取最新文章
      articleApi.getArticleListByAdmin({
        pageNum: 1,
        pageSize: 5,
        sortBy: 'publishTime',
        sortOrder: 'desc'
      }),
      // 获取最新用户
      userApi.getUsers({
        pageNum: 1,
        pageSize: 5,
        sortBy: 'createTime',
        sortOrder: 'desc'
      })
    ]);

    // 处理统计数据
    if (dashboardStats.code === 200 && dashboardStats.data) {
      stats.value = {
        articleCount: dashboardStats.data.articleTotalCount || 0,
        articleGrowth: dashboardStats.data.articleGrowthRate || 0,
        userCount: dashboardStats.data.userTotalCount || 0,
        userGrowth: dashboardStats.data.userGrowthRate || 0,
        commentCount: dashboardStats.data.commentTotalCount || 0,
        commentGrowth: dashboardStats.data.commentGrowthRate || 0,
        likeCount: dashboardStats.data.likeTotalCount || 0,
        likeGrowth: dashboardStats.data.likeGrowthRate || 0
      };
    }

    // 处理最新文章数据
    if (articleList.code === 200 && articleList.data) {
      latestArticles.value = articleList.data.record || [];
    }

    // 处理最新用户数据
    if (userList.code === 200 && userList.data) {
      latestUsers.value = userList.data.record || [];
    }
  } catch (error) {
    console.error('获取仪表盘数据失败:', error);
  }
}

// 跳转到文章管理
const goToArticles = () => {
  router.push('/admin/articles')
}

// 跳转到用户管理
const goToUsers = () => {
  router.push('/admin/users')
}

// 页面加载时初始化数据
onMounted(() => {
  initData()
})
</script>

<style scoped>
.admin-dashboard {
  padding: 0 20px;
}

@media (max-width: 768px) {
  .admin-dashboard {
    padding: 0 10px;
  }
}

.admin-page-title {
  font-size: 24px;
  color: #303133;
  margin-bottom: 20px;
  font-weight: bold;
}

.dashboard-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  height: 150px;
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
}

.stat-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 100%;
}

.stat-info {
  flex: 1;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin: 0 0 8px 0;
}

.stat-value {
  font-size: 32px;
  color: #303133;
  margin: 0 0 8px 0;
  font-weight: bold;
}

.stat-change {
  font-size: 12px;
  color: #909399;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 4px;
}

.change-value {
  font-weight: bold;
}

.change-value.positive {
  color: #67c23a;
}

.change-value.negative {
  color: #f56c6c;
}

.change-label {
  margin-left: 4px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 32px;
  color: #fff;
}

.article-icon {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.user-icon {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.comment-icon {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.like-icon {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.dashboard-content {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
}

.content-card {
  min-height: 300px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h3 {
  margin: 0;
  font-size: 16px;
  color: #303133;
}

.truncate-text {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
