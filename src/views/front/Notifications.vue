<template>
  <MainLayout>
    <!-- 左侧边栏插槽: 不显示内容 -->
    <template #left-sidebar>
      <div class="empty-sidebar"></div>
    </template>

    <div class="notifications-container">
      <div class="notifications-header">
        <h2 class="page-title">通知中心</h2>
        <div class="header-actions">
          <el-button
              type="primary"
              size="small"
              @click="markAllAsRead"
              :loading="loading"
          >
            全部已读
          </el-button>
        </div>
      </div>

      <div class="notifications-content">
        <!-- 通知列表 -->
        <div class="notification-list" v-if="notifications.length > 0">
          <div
              v-for="notification in notifications"
              :key="notification.id"
              class="notification-item"
              :class="{ 'read': notification.isRead }"
          >
            <div class="notification-content">
              <div class="notification-header">
                <span class="notification-type">{{ getNotificationType(notification.messageType) }}</span>
                <div class="notification-time">{{ formatRelativeTime(notification.createTime) }}</div>
              </div>
              <div class="notification-text">
                {{notification.content}}
              </div>
            </div>
            <div class="notification-actions">
              <el-button
                  type="text"
                  size="small"
                  @click="markAsRead(notification.id)"
                  v-if="!notification.isRead"
              >
                标记已读
              </el-button>
              <el-button
                  type="text"
                  size="small"
                  @click="deleteNotification(notification.id)"
              >
                删除
              </el-button>
            </div>
          </div>

          <!-- 分页组件 -->
          <div class="pagination-container">
            <el-pagination
                v-model:current-page="currentPage"
                v-model:page-size="pageSize"
                :page-sizes="[10, 20, 50, 100]"
                layout="total, sizes, prev, pager, next, jumper"
                :total="total"
                @size-change="handleSizeChange"
                @current-change="handlePageChange"
            />
          </div>
        </div>

        <!-- 空状态-->
        <div class="empty-state" v-else>
          <el-empty description="暂无通知"/>
        </div>
      </div>
    </div>

    <!-- 右侧边栏插槽: 不显示内容 -->
    <template #right-sidebar>
      <div class="empty-sidebar"></div>
    </template>
  </MainLayout>
</template>

<script setup>
import {ref, onMounted} from 'vue'
import {ElMessage} from 'element-plus'
import {useRouter} from 'vue-router'
import MainLayout from '../../components/layout/MainLayout.vue'
import {notificationApi} from '@/api/index.js'
import {formatRelativeTime} from '@/utils/date/index.js'

const router = useRouter()

// 通知列表数据
const notifications = ref([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)
const loading = ref(false)

// 加载通知列表
const loadNotifications = async () => {
  loading.value = true
  try {
    const response = await notificationApi.getMyNotifications(currentPage.value, pageSize.value)
    if (response.code === 200) {
      notifications.value = response.data.record || []
      total.value = response.data.totalCount || 0
    } else {
      ElMessage.error(response.message || '获取通知列表失败')
    }
  } catch (error) {

    ElMessage.error('获取通知列表失败')
  } finally {
    loading.value = false
  }
}

// 根据messageType获取通知类型名称
const getNotificationType = (messageType) => {
  const typeMap = {
    1: '系统通知',
    2: '系统通知', // 点赞通知
    3: '系统通知', // 评论通知
    4: '系统通知', // 关注通知
    5: '系统通知' // 收藏通知
  }
  return typeMap[messageType] || '系统通知'
}

// 跳转到文章详情页
const goToArticle = (articleId) => {
  router.push(`/article/${articleId}`)
}

// 跳转到用户主页
const goToUser = (userId) => {
  router.push(`/user/${userId}`)
}

// 标记通知为已读
const markAsRead = async (id) => {
  try {
    const response = await notificationApi.markAsRead(id)
    if (response.code === 200) {
      const notification = notifications.value.find(n => n.id === id)
      if (notification) {
        notification.isRead = true
      }
      ElMessage.success('标记已读成功')
    } else {
      ElMessage.error(response.message || '标记已读失败')
    }
  } catch (error) {

    ElMessage.error('标记已读失败')
  }
}

// 全部已读
const markAllAsRead = async () => {
  try {
    const response = await notificationApi.markAllAsRead()
    if (response.code === 200) {
      notifications.value.forEach(notification => {
        notification.isRead = true
      })
      ElMessage.success('全部已读成功')
    } else {
      ElMessage.error(response.message || '全部已读失败')
    }
  } catch (error) {

    ElMessage.error('全部已读失败')
  }
}

// 删除通知
const deleteNotification = async (id) => {
  try {
    const response = await notificationApi.deleteNotification(id)
    if (response.code === 200) {
      notifications.value = notifications.value.filter(n => n.id !== id)
      total.value--
      ElMessage.success('删除成功')
    } else {
      ElMessage.error(response.message || '删除失败')
    }
  } catch (error) {

    ElMessage.error('删除失败')
  }
}

// 处理分页大小变化
const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  loadNotifications()
}

// 处理页码变化
const handlePageChange = (page) => {
  currentPage.value = page
  loadNotifications()
}

// 组件挂载时加载数据
onMounted(() => {
  loadNotifications()
})
</script>

<style scoped>
.notifications-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.notifications-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 2px solid var(--border-color);
}

.page-title {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: var(--text-color);
}

.notifications-content {
  background-color: var(--card-background);
  border-radius: 8px;
  box-shadow: var(--shadow-md);
  padding: 20px;
}

.notification-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.notification-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 16px;
  background-color: var(--card-background);
  border-radius: 8px;
  transition: all 0.3s ease;
  border: 1px solid var(--border-color);
}

.notification-item:hover {
  background-color: var(--hover-background);
  box-shadow: var(--shadow-md);
}

.notification-item.read {
  opacity: 0.6;
}

.notification-content {
  flex: 1;
  min-width: 0;
}

.notification-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
}

.notification-type {
  font-size: 12px;
  font-weight: 500;
  color: var(--primary-color);
  background-color: var(--primary-light);
  padding: 2px 8px;
  border-radius: 12px;
}

.notification-time {
  font-size: 12px;
  color: var(--text-tertiary-color);
}

.notification-text {
  font-size: 14px;
  color: var(--text-color);
  line-height: 1.6;
  word-break: break-word;
  margin-left: 10px;
}

.notification-actions {
  display: flex;
  gap: 12px;
  margin-left: 20px;
}

.pagination-container {
  margin-top: 24px;
  display: flex;
  justify-content: center;
}

.empty-state {
  text-align: center;
  padding: 40px 0;
}

/* 通知链接样式 */
.notification-link {
  color: var(--primary-color);
  text-decoration: none;
  cursor: pointer;
  transition: all 0.3s;
}

.notification-link:hover {
  color: var(--primary-color);
  opacity: 0.9;
  text-decoration: underline;
}

.article-link {
  font-weight: 500;
}

.user-link {
  font-weight: 500;
  color: var(--success-color);
}

.user-link:hover {
  color: var(--success-color);
  opacity: 0.9;
}

@media (max-width: 768px) {
  .notifications-container {
    padding: 12px;
  }

  .notifications-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .page-title {
    font-size: 20px;
  }

  .notification-item {
    flex-direction: column;
    gap: 12px;
  }

  .notification-actions {
    margin-left: 0;
    justify-content: flex-end;
  }
}
</style>

