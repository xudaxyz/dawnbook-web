<template>
  <div class="user-detail-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1 class="page-title">用户详情</h1>
      <el-button 
        type="default" 
        plain 
        @click="handleBack" 
        class="back-button"
      >
        <font-awesome-icon :icon="['fas', 'arrow-left']"/>
        返回
      </el-button>
    </div>
    
    <!-- 主内容区 -->
    <div class="main-content">
      <!-- 用户概览卡片 -->
      <el-card 
        shadow="hover" 
        class="overview-card"
      >
        <div class="overview-header">
          <div class="user-basic-info">
            <div class="user-avatar">
              <el-avatar 
                :size="80" 
                class="avatar-lg"
              >
                <font-awesome-icon :icon="['fas', 'user']" size="2xl"/>
              </el-avatar>
            </div>
            <div class="user-info">
              <h2 class="user-name">{{ userInfo?.username || '加载中...' }}</h2>
              <p class="user-nickname">{{ userInfo?.nickname || '加载中...' }}</p>
              <div class="user-tags">
                <el-tag 
                  v-if="userInfo" 
                  :type="userInfo.role === 0 ? 'primary' : 'info'"
                  class="role-tag"
                >
                  {{ userInfo.role === 0 ? '管理员' : '普通用户' }}
                </el-tag>
                <el-tag 
                  v-if="userInfo" 
                  :type="userInfo.status === 1 ? 'success' : 'danger'"
                  class="status-tag"
                >
                  {{ userInfo.status === 1 ? '已启用' : '已禁用' }}
                </el-tag>
              </div>
            </div>
          </div>
          <div class="action-buttons">
            <el-button 
              type="primary" 
              @click="handleEdit"
              class="edit-button"
            >
              <font-awesome-icon :icon="['fas', 'pen-to-square']"/>
              编辑
            </el-button>
          </div>
        </div>
      </el-card>
      
      <!-- 详细信息卡片 -->
      <el-card 
        shadow="hover" 
        class="detail-card"
        v-if="!loading && userInfo"
      >
        <!-- 基本信息 -->
        <div class="info-section">
          <div class="section-header">
            <font-awesome-icon :icon="['fas', 'circle-info']" class="section-icon"/>
            <h3 class="section-title">基本信息</h3>
          </div>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">用户名</span>
              <span class="info-value">{{ userInfo.username }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">昵称</span>
              <span class="info-value">{{ userInfo.nickname }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">邮箱</span>
              <span class="info-value">{{ userInfo.email }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">手机号</span>
              <span class="info-value">{{ userInfo.phone || '未设置' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">注册时间</span>
              <span class="info-value">{{ formatDate(userInfo.createTime) }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">最后登录时间</span>
              <span class="info-value">{{ userInfo.lastLoginTime ? formatDate(userInfo.lastLoginTime) : '从未登录' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">注册IP</span>
              <span class="info-value">{{ userInfo.registerIp || '暂无'}}</span>
            </div>
            <div class="info-item">
              <span class="info-label">最后登录IP</span>
              <span class="info-value">{{ userInfo.lastLoginIp || '从未登录' }}</span>
            </div>
          </div>
        </div>
        
        <!-- 个人资料 -->
        <div class="info-section">
          <div class="section-header">
            <font-awesome-icon :icon="['fas', 'user']" class="section-icon"/>
            <h3 class="section-title">个人资料</h3>
          </div>
          <div class="info-grid">
            <div class="info-item">
              <span class="info-label">性别</span>
              <span class="info-value">{{ getGenderText(userInfo.gender) }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">出生日期</span>
              <span class="info-value">{{ userInfo.birthDate ? formatDate(userInfo.birthDate) : '未设置' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">所在地</span>
              <span class="info-value">{{ userInfo.location || '未设置' }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">个人网站</span>
              <span class="info-value">
                <a 
                  v-if="userInfo.website" 
                  :href="userInfo.website" 
                  target="_blank"
                  class="website-link"
                >
                  {{ userInfo.website }}
                </a>
                <span v-else>未设置</span>
              </span>
            </div>
            <div class="info-item full-width">
              <span class="info-label">个人签名</span>
              <span class="info-value">{{ userInfo.signature || '未设置' }}</span>
            </div>
            <div class="info-item full-width">
              <span class="info-label">个人简介</span>
              <span class="info-value profile-value">{{ userInfo.profile || '未设置' }}</span>
            </div>
          </div>
        </div>
        
        <!-- 统计信息 -->
        <div class="info-section">
          <div class="section-header">
            <font-awesome-icon :icon="['fas', 'chart-line']" class="section-icon"/>
            <h3 class="section-title">统计信息</h3>
          </div>
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-icon article-icon">
                <font-awesome-icon :icon="['fas', 'file-lines']"/>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ userInfo.articleCount || 0 }}</div>
                <div class="stat-label">文章数</div>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon fans-icon">
                <font-awesome-icon :icon="['fas', 'users']"/>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ userInfo.fansCount || 0 }}</div>
                <div class="stat-label">粉丝数</div>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon follow-icon">
                <font-awesome-icon :icon="['fas', 'user-friends']"/>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ userInfo.followCount || 0 }}</div>
                <div class="stat-label">关注数</div>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon collect-icon">
                <font-awesome-icon :icon="['fas', 'star']"/>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ userInfo.collectCount || 0 }}</div>
                <div class="stat-label">收藏数</div>
              </div>
            </div>
            <div class="stat-card">
              <div class="stat-icon draft-icon">
                <font-awesome-icon :icon="['fas', 'file-alt']"/>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ userInfo.draftCount || 0 }}</div>
                <div class="stat-label">草稿数</div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 操作按钮 -->
        <div class="action-section">
          <el-button
              type="info"
              @click="handleResetPassword"
              class="action-btn"
            >
              <font-awesome-icon :icon="['fas', 'key']"/>
              重置密码
            </el-button>
            <el-button
              :type="userInfo.status === 1 ? 'warning' : 'success'"
              @click="handleToggleStatus"
              class="action-btn"
            >
              <font-awesome-icon :icon="['fas', userInfo.status === 1 ? 'lock' : 'toggle-on']"/>
              {{ userInfo.status === 1 ? '禁用账号' : '启用账号' }}
            </el-button>
            <el-button
              type="danger"
              @click="handleDelete"
              class="action-btn"
            >
              <font-awesome-icon :icon="['fas', 'trash-can']"/>
              删除用户
            </el-button>
        </div>
      </el-card>
      
      <!-- 加载状态 -->
      <el-card 
        shadow="hover" 
        class="loading-card"
        v-if="loading"
      >
        <div class="loading-container">
          <el-skeleton :rows="15" animated />
        </div>
      </el-card>
      
      <!-- 错误状态 -->
      <el-card 
        shadow="hover" 
        class="error-card"
        v-if="!loading && !userInfo"
      >
        <div class="error-container">
          <el-empty description="用户信息加载失败" />
          <el-button type="primary" @click="loadUserInfo" class="retry-button">
            <font-awesome-icon :icon="['fas', 'rotate-right']"/>
            重新加载
          </el-button>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { userApi } from '@/api/index.js'
import { formatDate } from "@/utils/date/index.js";

const route = useRoute()
const router = useRouter()
const loading = ref(true)
const userInfo = ref(null)

// 获取性别文本
const getGenderText = (gender) => {
  switch (gender) {
    case 0: return '未知'
    case 1: return '男'
    case 2: return '女'
    default: return '未知'
  }
}

// 加载用户信息
const loadUserInfo = async () => {
  const userId = route.params.id
  if (!userId) {
    ElMessage.error('用户ID不存在')
    await router.push('/admin/users')
    return
  }
  
  loading.value = true
  try {
    const response = await userApi.getUserDetail(userId)
    userInfo.value = response.data
  } catch (error) {
    ElMessage.error('加载用户信息失败: ' + (error.response?.data?.message || error.message))
    userInfo.value = null
  } finally {
    loading.value = false
  }
}

// 编辑用户
const handleEdit = () => {
  router.push(`/admin/users/${route.params.id}/edit`)
}

// 重置密码
const handleResetPassword = async () => {
  try {
    await ElMessageBox.confirm('确定要重置该用户的密码吗？新密码将随机生成。', '重置密码确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const response = await userApi.resetUserPassword(route.params.id)
    ElMessage.success(response.message || "密码重置成功")
    console.log('新密码:', response.data)
  } catch (error) {
    if (error === 'cancel') return
    ElMessage.error('重置密码失败: ' + (error.response?.data?.message || error.message))
  }
}

// 切换用户状态
const handleToggleStatus = async () => {
  try {
    const newStatus = userInfo.value.status === 1 ? 0 : 1
    const response = await userApi.updateUserStatus(route.params.id, { status: newStatus })
    ElMessage.success(response.message || "状态更新成功")
    userInfo.value.status = newStatus
  } catch (error) {
    ElMessage.error('更新状态失败: ' + (error.response?.data?.message || error.message))
  }
}

// 删除用户
const handleDelete = async () => {
  try {
    await ElMessageBox.confirm('确定要删除这个用户吗？删除后不可恢复!', '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'danger'
    })
    
    await userApi.deleteUser(route.params.id)
    ElMessage.success('删除成功')
    router.push('/admin/users')
  } catch (error) {
    if (error === 'cancel') return
    ElMessage.error('删除失败: ' + (error.response?.data?.message || error.message))
  }
}

// 返回用户管理页面
const handleBack = () => {
  router.push('/admin/users')
}

// 页面加载时获取用户信息
onMounted(() => {
  loadUserInfo()
})
</script>

<style scoped>
/* 主页面容器 */
.user-detail-page {
  width: 100%;
  min-height: calc(100vh - 120px);
  padding: 30px 20px;
  box-sizing: border-box;
  background-color: var(--background-color, #f8fafc);
}

/* 页面头部 */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--border-color, #e2e8f0);
}

.back-button {
  transition: all 0.3s ease;
  padding: 8px 16px;
}

.back-button:hover {
  background-color: var(--hover-background, #f1f5f9);
  transform: translateX(-2px);
}

.page-title {
  font-size: 28px;
  color: var(--text-color, #1e293b);
  font-weight: 700;
  margin: 0;
  flex: 1;
}

/* 主内容区 */
.main-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* 概览卡片 */
.overview-card {
  background-color: var(--card-background, #ffffff);
  border-radius: var(--border-radius-lg, 12px);
  box-shadow: var(--shadow-md, 0 4px 6px -1px rgba(0, 0, 0, 0.1));
  overflow: hidden;
  transition: all 0.3s ease;
}

.overview-card:hover {
  box-shadow: var(--shadow-lg, 0 10px 15px -3px rgba(0, 0, 0, 0.1));
}

.overview-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 30px;
  background: linear-gradient(135deg, #f6f9fc 0%, #ffffff 100%);
  border-bottom: 1px solid var(--border-color, #e2e8f0);
}

.user-basic-info {
  display: flex;
  align-items: center;
  gap: 24px;
}

.user-avatar {
  flex-shrink: 0;
}

.avatar-lg {
  border: 3px solid rgba(59, 130, 246, 0.1);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.user-info {
  flex: 1;
}

.user-name {
  font-size: 24px;
  font-weight: 700;
  color: var(--text-color, #1e293b);
  margin: 0 0 4px 0;
}

.user-nickname {
  font-size: 16px;
  color: var(--text-secondary-color, #64748b);
  margin: 0 0 12px 0;
}

.user-tags {
  display: flex;
  gap: 12px;
}

.role-tag, .status-tag {
  font-size: 14px;
  padding: 4px 12px;
  border-radius: var(--border-radius-md, 8px);
}

.action-buttons {
  display: flex;
  gap: 12px;
}

.edit-button {
  padding: 10px 20px;
  border-radius: var(--border-radius-md, 8px);
  font-weight: 500;
  transition: all 0.3s ease;
}

.edit-button:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md, 0 4px 6px -1px rgba(0, 0, 0, 0.1));
}

/* 详细信息卡片 */
.detail-card {
  background-color: var(--card-background, #ffffff);
  border-radius: var(--border-radius-lg, 12px);
  box-shadow: var(--shadow-md, 0 4px 6px -1px rgba(0, 0, 0, 0.1));
  transition: all 0.3s ease;
  padding: 30px;
}

.detail-card:hover {
  box-shadow: var(--shadow-lg, 0 10px 15px -3px rgba(0, 0, 0, 0.1));
}

/* 信息区块 */
.info-section {
  margin-bottom: 36px;
  padding-bottom: 24px;
  border-bottom: 1px solid var(--border-color, #e2e8f0);
}

.info-section:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.section-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
}

.section-icon {
  color: var(--primary-color, #3b82f6);
  font-size: 20px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-color, #1e293b);
  margin: 0;
}

/* 信息网格 */
.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.info-item.full-width {
  grid-column: 1 / -1;
}

.info-label {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary-color, #64748b);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.info-value {
  font-size: 16px;
  color: var(--text-color, #1e293b);
  line-height: 1.4;
}

.profile-value {
  white-space: pre-line;
  line-height: 1.6;
}

.website-link {
  color: var(--primary-color, #3b82f6);
  text-decoration: none;
  transition: color 0.3s ease;
}

.website-link:hover {
  color: #2563eb;
  text-decoration: underline;
}

/* 统计网格 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 20px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  background-color: rgba(248, 250, 252, 0.8);
  border-radius: var(--border-radius-lg, 12px);
  transition: all 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md, 0 4px 6px -1px rgba(0, 0, 0, 0.1));
  background-color: rgba(248, 250, 252, 1);
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  flex-shrink: 0;
}

.article-icon {
  background-color: rgba(59, 130, 246, 0.1);
  color: var(--primary-color, #3b82f6);
}

.fans-icon {
  background-color: rgba(16, 185, 129, 0.1);
  color: var(--success-color, #10b981);
}

.follow-icon {
  background-color: rgba(245, 158, 11, 0.1);
  color: var(--warning-color, #f59e0b);
}

.collect-icon {
  background-color: rgba(239, 68, 68, 0.1);
  color: var(--error-color, #ef4444);
}

.draft-icon {
  background-color: rgba(139, 92, 246, 0.1);
  color: #8b5cf6;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: var(--text-color, #1e293b);
  line-height: 1;
}

.stat-label {
  font-size: 14px;
  color: var(--text-secondary-color, #64748b);
  margin-top: 4px;
}

/* 操作按钮区 */
.action-section {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 30px;
  padding-top: 24px;
  border-top: 1px solid var(--border-color, #e2e8f0);
}

.action-btn {
  padding: 10px 20px;
  border-radius: var(--border-radius-md, 8px);
  font-weight: 500;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: 6px;
}

.action-btn:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md, 0 4px 6px -1px rgba(0, 0, 0, 0.1));
}

/* 加载和错误卡片 */
.loading-card, .error-card {
  background-color: var(--card-background, #ffffff);
  border-radius: var(--border-radius-lg, 12px);
  box-shadow: var(--shadow-md, 0 4px 6px -1px rgba(0, 0, 0, 0.1));
  padding: 40px;
}

.loading-container {
  width: 100%;
}

.error-container {
  text-align: center;
  padding: 60px 20px;
}

.retry-button {
  margin-top: 20px;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 20px;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .info-grid {
    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  }
  
  .stats-grid {
    grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  }
}

@media (max-width: 768px) {
  .user-detail-page {
    padding: 20px 15px;
  }
  
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .back-button {
    margin-right: 0;
  }
  
  .page-title {
    font-size: 24px;
  }
  
  .overview-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
    padding: 20px;
  }
  
  .user-basic-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .detail-card {
    padding: 20px;
  }
  
  .info-grid {
    grid-template-columns: 1fr;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .action-section {
    flex-direction: column;
    align-items: stretch;
  }
  
  .action-btn {
    width: 100%;
    justify-content: center;
  }
}

@media (max-width: 480px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .stat-card {
    justify-content: center;
    text-align: center;
  }
}
</style>