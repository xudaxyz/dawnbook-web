<template>
  <MainLayout class="profile-layout">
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
                <div class="avatar-upload" @click="handleAvatarUpload">
                  <font-awesome-icon :icon="['fas', 'camera']"></font-awesome-icon>
                  <input
                      type="file"
                      ref="avatarFile"
                      accept="image/*"
                      style="display: none;"
                      @change="onAvatarChange"
                  />
                </div>
              </div>

              <!-- 基本信息 -->
              <div class="basic-info">
                <h1 class="username">{{ userInfo.nickname|| '用户' }}</h1>

                <!-- 性别和个人简介-->
                <div class="bio-gender">
                  <div class="user-gender" v-if="userInfo.gender && userInfo.gender !== 'unknown'">
                    <font-awesome-icon :icon="getGenderIcon(userInfo.gender)" class="gender-icon"
                                       :style="getGenderIconStyle(userInfo.gender)"></font-awesome-icon>
                  </div>
                  <p class="user-bio">{{ userInfo.profile || '这个人很懒,还没有设置个人简介' }}</p>
                </div>

                <!-- 简单资料显示-->
                <div class="simple-info" v-if="!showDetailedInfo">
                  <el-button
                      type="info"
                      plain
                      size="small"
                      @click="toggleDetailedInfo"
                      class="view-detail-btn"
                  >
                    查看详细资料
                  </el-button>
                </div>

                <!-- 详细资料显示 -->
                <div class="detailed-info" :class="{ active: showDetailedInfo }" v-else>
                  <div class="info-row">
                    <span class="info-label">邮箱: </span>
                    <span class="info-value">{{ userInfo.email || '未绑定邮箱' }}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-label">手机号: </span>
                    <span class="info-value">{{ userInfo.phone || '未绑定手机号' }}</span>
                  </div>
                  <div class="info-row">
                    <span class="info-label">加入时间: </span>
                    <span class="info-value">{{ formatDate(registerTime) || '未知' }}</span>
                  </div>
                  <el-button
                      type="info"
                      plain
                      size="small"
                      @click="toggleDetailedInfo"
                      class="toggle-btn"
                  >
                    收起详细资料
                  </el-button>
                </div>
              </div>
            </div>

            <!-- 右侧操作按钮 -->
            <div class="profile-actions">
              <el-button
                  type="primary"
                  @click="goToEditProfile"
                  class="edit-btn"
              >
                <font-awesome-icon :icon="['fas', 'edit']"></font-awesome-icon>
                编辑个人资料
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
          <el-tab-pane label="我的文章">
            <div class="articles-section">
              <div class="articles-container">
                <el-empty v-if="articles.length === 0" description="暂无文章"/>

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
                    <span class="meta-item" v-if="article.category">
                      <el-tag size="small" effect="light">{{ article.category }}</el-tag>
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
                        type="success"
                        link
                        @click="viewArticle(article.id)"
                    >
                      <font-awesome-icon :icon="['fas', 'eye']"></font-awesome-icon>
                      查看
                    </el-button>
                    <el-button
                        type="default"
                        link
                        @click="editArticle(article.id)"
                    >
                      <font-awesome-icon :icon="['fas', 'pen-to-square']"></font-awesome-icon>
                      编辑
                    </el-button>
                    <el-button
                        type="danger"
                        link
                        @click="deleteArticle(article.id)"
                    >
                      <font-awesome-icon :icon="['fas', 'trash']"></font-awesome-icon>
                      删除
                    </el-button>
                  </div>
                </el-card>
              </div>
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
          </el-tab-pane>

          <el-tab-pane label="我的收藏">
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
                      收藏于 {{ formatDate(article.createTime) }}
                    </span>
                    <span class="meta-item">
                      <font-awesome-icon :icon="['fas', 'eye']"></font-awesome-icon>
                      {{ article.viewCount || 0 }} 阅读
                    </span>
                    <span class="meta-item" v-if="article.category">
                      <el-tag size="small" effect="light">{{ article.category }}</el-tag>
                    </span>
                  </div>

                  <div class="collection-summary" v-if="article.summary">
                    {{ article.summary }}
                  </div>

                  <div class="collection-actions">
                    <el-button
                        type="danger"
                        link
                        @click="unCollectArticle(article.id)"
                    >
                      <font-awesome-icon :icon="['fas', 'trash']"></font-awesome-icon>
                      取消收藏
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

          <el-tab-pane label="我的举报">
            <div class="reports-section">
              <div class="reports-container">
                <el-empty v-if="reports.length === 0" description="暂无举报记录" />

                <el-card
                    v-for="report in reports"
                    :key="report.id"
                    class="report-item"
                    shadow="hover"
                >
                  <div class="report-header">
                    <h3 class="report-article-title">{{ report.articleTitle || '未知文章' }}</h3>
                    <div class="report-status" :class="getReportStatusClass(report.status)">
                      {{ getReportStatusText(report.status) }}
                    </div>
                  </div>

                  <div class="report-meta">
                    <span class="meta-item">
                      <font-awesome-icon :icon="['fas', 'calendar-alt']"></font-awesome-icon>
                      举报于 {{ formatDate(report.reportTime) }}
                    </span>
                    <span class="meta-item" v-if="report.handleTime">
                      <font-awesome-icon :icon="['fas', 'check-circle']"></font-awesome-icon>
                      处理于 {{ formatDate(report.handleTime) }}
                    </span>
                    <span class="meta-item">
                      <el-tag size="small" effect="light">{{ report.reportReasonText }}</el-tag>
                    </span>
                  </div>

                  <div class="report-description" v-if="report.reportDescription">
                    <h4 class="section-title">举报描述：</h4>
                    <p class="description-content">{{ report.reportDescription }}</p>
                  </div>

                  <div class="report-handle-result" v-if="report.handleResult">
                    <h4 class="section-title">处理结果：</h4>
                    <p class="result-content">{{ report.handleResult }}</p>
                  </div>

                  <div class="report-actions">
                    <el-button
                        type="default"
                        link
                        @click="viewReportedArticle(report.articleId)"
                    >
                      <font-awesome-icon :icon="['fas', 'eye']"></font-awesome-icon>
                      查看文章
                    </el-button>
                  </div>
                </el-card>
              </div>
              
              <!-- 举报列表分页 -->
              <div class="pagination-container" v-if="reportsTotal > 0">
                <el-pagination
                    v-model:current-page="reportsPage"
                    v-model:page-size="reportsPageSize"
                    :page-sizes="[5, 10, 20, 50]"
                    layout="total, sizes, prev, pager, next, jumper"
                    :total="reportsTotal"
                    @size-change="handleReportsSizeChange"
                    @current-change="handleReportsCurrentChange"
                />
              </div>
            </div>
          </el-tab-pane>

          <el-tab-pane label="账号安全">
            <div class="security-section">
              <div class="security-container">
                <div class="security-item">
                  <div class="item-info">
                    <h4 class="item-title">修改密码</h4>
                    <p class="item-desc">定期修改密码可提高账号安全</p>
                  </div>
                  <el-button type="primary" @click="changePassword">修改</el-button>
                </div>

                <div class="security-divider"></div>

                <div class="security-item">
                  <div class="item-info">
                    <h4 class="item-title">绑定手机</h4>
                    <p class="item-desc">绑定手机后可用于登录和找回密码</p>
                  </div>
                  <div class="item-actions">
                    <span class="item-status">{{ userInfo.phone || '未绑定' }}</span>
                    <el-button type="primary" @click="bindPhone">绑定</el-button>
                  </div>
                </div>
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>

      <!-- 修改密码对话框-->
      <el-dialog
          v-model="passwordDialogVisible"
          title="修改密码"
          width="500px"
          center
      >
        <el-form
            :model="passwordForm"
            :rules="passwordRules"
            ref="passwordForm"
            label-position="top"
        >
          <el-form-item label="当前密码" prop="oldPassword">
            <el-input v-model="passwordForm.oldPassword" type="password" show-password placeholder="请输入当前密码"/>
          </el-form-item>
          <el-form-item label="新密码" prop="newPassword">
            <el-input v-model="passwordForm.newPassword" type="password" show-password placeholder="请输入新密码"/>
          </el-form-item>
          <el-form-item label="确认密码" prop="confirmPassword">
            <el-input v-model="passwordForm.confirmPassword" type="password" show-password
                      placeholder="请再次输入新密码"/>
          </el-form-item>
        </el-form>
        <template #footer>
          <span class="dialog-footer">
            <el-button @click="passwordDialogVisible = false">取消</el-button>
            <el-button type="primary" @click="submitChangePassword">确认修改</el-button>
          </span>
        </template>
      </el-dialog>
    </div>
  </MainLayout>
</template>

<script setup>
import {ref, reactive, onMounted} from 'vue'
import {useRouter} from 'vue-router'
import {ElMessage} from 'element-plus'
import {articleApi, userApi, articleCollectionApi, articleReportApi} from '@/api/index.js'
import { useLayoutStore } from '@/stores/layoutState.js'
import MainLayout from '../../components/layout/MainLayout.vue'
import {formatDate} from '@/utils/date/index.js'

const router = useRouter()
// 使用layout store管理选项卡状态
const layoutStore = useLayoutStore()
// 从layout store中读取选项卡状态
const activeTab = ref(layoutStore.profileActiveTab)
const userInfo = reactive({})
const registerTime = ref('')
const lastLoginTime = ref('')

// 详细资料显示控制
const showDetailedInfo = ref(false)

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

// 举报相关数据
const reports = ref([])
const reportsTotal = ref(0)
const reportsPage = ref(1)
const reportsPageSize = ref(5)

// 密码对话框
const passwordDialogVisible = ref(false)
const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// 密码验证规则
const passwordRules = reactive({
  oldPassword: [
    {required: true, message: '请输入当前密码', trigger: 'blur'}
  ],
  newPassword: [
    {required: true, message: '请输入新密码', trigger: 'blur'},
    {min: 6, message: '新密码长度不能少于6位', trigger: 'blur'}
  ],
  confirmPassword: [
    {required: true, message: '请确认新密码', trigger: 'blur'},
    {
      validator: (_rule, value, callback) => {
        if (value !== passwordForm.newPassword) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
})

// 密码表单引用
const passwordFormRef = ref(null)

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

// 切换详细资料显示
const toggleDetailedInfo = () => {
  showDetailedInfo.value = !showDetailedInfo.value
}

// 跳转到编辑个人资料页面
const goToEditProfile = () => {
  router.push('/profile/edit')
}

// 获取用户信息
const getUserInfo = async () => {
  try {
    // 先尝试从API获取最新信息
    const response = await userApi.getCurrentUserInfo()
    if (response.code === 200) {
      // 确保avatar是字符串
      if (response.data.avatar && typeof response.data.avatar === 'object') {
        response.data.avatar = response.data.avatar || ''
      }
      Object.assign(userInfo, response.data)

      // 更新本地存储 - 使用sessionStorage存储用户信息, 避免不同用户间的信息泄露
      sessionStorage.setItem('userInfo', JSON.stringify(response.data))
    } else {
      // API获取失败, 从本地存储获取 - 优先从sessionStorage获取
      const userInfoStr = sessionStorage.getItem('userInfo') || localStorage.getItem('userInfo')

      if (userInfoStr) {
        const userData = JSON.parse(userInfoStr)
        // 确保avatar是字符串
        if (userData.avatar && typeof userData.avatar === 'object') {
          userData.avatar = userData.avatar || ''
        }
        Object.assign(userInfo, userData)
      }
    }

    // 设置时间信息
    registerTime.value = userInfo.createTime
    lastLoginTime.value = userInfo.lastLoginTime
  } catch (e) {
    ElMessage.error(e.message || '获取用户信息失败')

    // 从本地存储获取- 优先从sessionStorage获取
    const userInfoStr = sessionStorage.getItem('userInfo') || localStorage.getItem('userInfo')
    if (userInfoStr) {
      const userData = JSON.parse(userInfoStr)
      // 确保avatar是字符串
      if (userData.avatar && typeof userData.avatar === 'object') {
        userData.avatar = userData.avatar.url || ''
      }
      Object.assign(userInfo, userData)
    }
  }
}

// 获取用户文章列表
const loadArticles = async () => {
  try {
    if (!userInfo.id) return

    const response = await articleApi.getUserArticles(userInfo.id, {
      pageNum: articlesPage.value,
      pageSize: articlesPageSize.value,
      statusList: [0, 1, 2, 3], // 0: 草稿, 1: 待审核, 2: 已发布, 3: 下架
      keyword: '',
      isRecycled: false
    })
    if (response.code === 200) {
      articles.value = response.data.record || []
      articlesTotal.value = articles.value.length
    } else {
      ElMessage.error(response.message || '获取文章列表失败')
    }
  } catch (error) {
    ElMessage.error('获取文章列表失败')
  }
}

// 获取用户收藏文章列表
const loadCollections = async () => {
  try {
    const response = await articleCollectionApi.getUserCollectedArticles(collectionsPage.value, collectionsPageSize.value, userInfo.id)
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

// 获取用户举报历史记录
const loadReports = async () => {
  try {
    const response = await articleReportApi.getUserReportHistory(reportsPage.value, reportsPageSize.value)
    if (response.code === 200) {
      reports.value = response.data.record || []
      reportsTotal.value = response.data.total || 0
    } else {
      ElMessage.error(response.message || '获取举报记录失败')
    }
  } catch (error) {
    ElMessage.error('获取举报记录失败')
  }
}

// 处理标签页变化, 加载对应内容
const handleTabChange = (tabName) => {
  // 保存选项卡状态到layout store
  layoutStore.setProfileActiveTab(tabName)
  if (tabName === '0') {
    // 我的文章
    loadArticles()
  } else if (tabName === '1') {
    // 我的收藏
    loadCollections()
  } else if (tabName === '2') {
    // 我的举报
    loadReports()
  }
}

// 编辑文章
const editArticle = (id) => {
  router.push(`/article/edit?id=${id}`)
}

// 查看文章
const viewArticle = (id) => {
  router.push(`/article/${id}`)
}

// 删除文章
const deleteArticle = async (articleId) => {
  try {
    const response = await articleApi.deleteArticle(articleId)
    if (response.code === 200) {
      articles.value = articles.value.filter(article => article.id !== articleId)
      articlesTotal.value = articlesTotal.value - 1
      ElMessage.success(response.message || '删除成功, 文章已移至回收站')
    } else {
      ElMessage.error(response.message || '删除文章失败')
    }
    await loadArticles()
  } catch (error) {
    ElMessage.error('删除文章失败')
  }
}

// 取消收藏
const unCollectArticle = async (articleId) => {
  try {
    const result = await articleCollectionApi.unCollectArticle(articleId)
    if(result.code === 200) {
      ElMessage.success(result.message || '取消收藏成功')
    }
    // 重新加载收藏列表
    await loadCollections()
  } catch (error) {
    ElMessage.error('取消收藏失败')
  }
}

// 文章列表分页处理
const handleArticlesSizeChange = (size) => {
  articlesPageSize.value = size
  articlesPage.value = 1
  loadArticles()
}

const handleArticlesCurrentChange = (current) => {
  articlesPage.value = current
  loadArticles()
}

// 收藏列表分页处理
const handleCollectionsSizeChange = (size) => {
  collectionsPageSize.value = size
  collectionsPage.value = 1
  loadCollections()
}

const handleCollectionsCurrentChange = (current) => {
  collectionsPage.value = current
  loadCollections()
}

// 举报列表分页处理
const handleReportsSizeChange = (size) => {
  reportsPageSize.value = size
  reportsPage.value = 1
  loadReports()
}

const handleReportsCurrentChange = (current) => {
  reportsPage.value = current
  loadReports()
}

// 获取文章状态样式类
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

// 获取举报状态样式类
const getReportStatusClass = (status) => {
  const classMap = {
    0: 'status-pending',
    1: 'status-processed',
    2: 'status-ignored'
  }
  return classMap[status] || ''
}

// 获取举报状态文本
const getReportStatusText = (status) => {
  const textMap = {
    0: '待处理',
    1: '已处理',
    2: '已忽略'
  }
  return textMap[status] || '未知状态'
}

// 查看被举报文章
const viewReportedArticle = (articleId) => {
  if (articleId) {
    router.push(`/article/${articleId}`)
  }
}

// 修改密码
const changePassword = () => {
  passwordDialogVisible.value = true
}

// 提交密码修改
const submitChangePassword = async () => {
  try {
    // 密码表单验证和提交逻辑
    ElMessage.success('密码修改功能开发中')
    passwordDialogVisible.value = false
  } catch (error) {
    ElMessage.error('密码修改失败')
  }
}

// 绑定手机
const bindPhone = () => {
  ElMessage.info('绑定手机功能开发中')
}

// 头像上传
const avatarFile = ref(null)

const handleAvatarUpload = () => {
  avatarFile.value.click()
}

const onAvatarChange = async (e) => {
  const file = e.target.files[0]
  if (!file) return

  // 检查文件大小
  if (file.size > 5 * 1024 * 1024) {
    ElMessage.error('图片大小不能超过5MB')
  }

  try {
    const formData = new FormData()
    formData.append('avatar', file)

    const response = await userApi.updateAvatar(formData)
    if (response.code === 200) {
      // 确保avatar是字符串
      const avatarUrl = response.data.avatar || ''
      userInfo.avatar = typeof avatarUrl === 'object' ? avatarUrl.url || '' : avatarUrl
      ElMessage.success(response.message || '头像更新成功')

      // 更新本地存储 - 使用sessionStorage存储用户信息, 避免不同用户间的信息泄露
      sessionStorage.setItem('userInfo', JSON.stringify(userInfo))
    } else {
      ElMessage.error(response.message || '头像更新失败')
    }
  } catch (error) {
    ElMessage.error('头像更新失败')
  } finally {
    // 清空文件选择
    if (avatarFile.value) {
      avatarFile.value.value = ''
    }
  }
}

// 组件挂载时获取用户信息和对应选项卡的数据
onMounted(async () => {
  await getUserInfo()
  // 根据当前选中的选项卡加载对应的数据
  if (activeTab.value === '0') {
    // 我的文章
    await loadArticles()
  } else if (activeTab.value === '1') {
    // 我的收藏
    await loadCollections()
  } else if (activeTab.value === '2') {
    // 我的举报
    await loadReports()
  }
})
</script>

<style scoped>
/* 隐藏左右侧边栏, 只显示中间内容区 */
.profile-layout :deep(.left-sidebar),
.profile-layout :deep(.right-sidebar) {
  display: none !important;
}

/* 调整中间内容区为100%宽度 */
.profile-layout :deep(.main-content) {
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
}

.profile-header {
  margin-bottom: 24px;
}

.profile-card {
  border: none;
  border-radius: 12px;
  box-shadow: var(--shadow-md);
  overflow: hidden;
  background-color: var(--card-background);
}

.profile-content-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 30px;
  padding: 30px;
}

.profile-main-info {
  display: flex;
  align-items: flex-start;
  gap: 24px;
  flex: 1;
}

.avatar-wrapper {
  position: relative;
  width: 120px;
  height: 120px;
  flex-shrink: 0;
}

.profile-avatar {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  object-fit: cover;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.profile-avatar:hover {
  transform: scale(1.02);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
}

.avatar-upload {
  position: absolute;
  bottom: 8px;
  right: 8px;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.6);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid white;
  font-size: 12px;
  opacity: 0;
}

.avatar-wrapper:hover .avatar-upload {
  opacity: 1;
}

.avatar-upload:hover {
  background: rgba(0, 0, 0, 0.8);
  transform: scale(1.1);
}

.basic-info {
  flex: 1;
  min-width: 0;
}

.username {
  margin: 0 0 12px 0;
  font-size: 26px;
  font-weight: 700;
  color: var(--text-color);
  letter-spacing: -0.3px;
  line-height: 1.3;
}

.bio-gender {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.user-gender {
  font-size: 16px;
  margin-top: 2px;
  flex-shrink: 0;
}

.gender-icon {
  transition: transform 0.3s ease;
}

.user-gender:hover .gender-icon {
  transform: scale(1.1);
}

.user-bio {
  margin: 0;
  font-size: 15px;
  color: var(--text-secondary-color);
  line-height: 1.6;
  flex: 1;
  min-width: 0;
  word-break: break-word;
}

.detailed-info {
  background-color: var(--card-background);
  border-radius: 8px;
  padding: 20px;
  margin-top: 12px;
  border: 1px solid var(--border-color);
  transition: all 0.5s cubic-bezier(0.4, 0, 0.2, 1);
  opacity: 0;
  max-height: 0;
  overflow: hidden;
  transform: translateY(-10px);
}

.detailed-info.active {
  opacity: 1;
  max-height: 300px;
  transform: translateY(0);
}

.view-detail-btn {
  border-color: var(--border-color) !important;
  color: var(--text-tertiary-color) !important;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
  background-color: transparent !important;
  box-shadow: none !important;
}

.view-detail-btn:hover {
  border-color: var(--border-color) !important;
  color: var(--text-secondary-color) !important;
  background-color: rgba(0, 0, 0, 0.02) !important;
  transform: translateY(-1px);
}

.toggle-btn {
  border-color: var(--border-color) !important;
  color: var(--text-tertiary-color) !important;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
  background-color: transparent !important;
  box-shadow: none !important;
}

.toggle-btn:hover {
  border-color: var(--border-color) !important;
  color: var(--text-secondary-color) !important;
  background-color: rgba(0, 0, 0, 0.02) !important;
  transform: translateY(-1px);
}

.info-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
  font-size: 14px;
}

.info-row:last-child {
  margin-bottom: 0;
}

.info-label {
  color: var(--text-tertiary-color);
  font-weight: 500;
  min-width: 70px;
}

.info-value {
  color: var(--text-color);
  font-weight: 400;
}

.toggle-btn {
  margin-top: 12px;
}

.profile-actions {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.edit-btn {
  border-radius: 6px;
  padding: 8px 20px;
  font-size: 14px;
  font-weight: 500;
  background-color: var(--primary-color);
  border: none;
  transition: all 0.3s ease;
  box-shadow: var(--shadow-sm);
}

.edit-btn:hover {
  background-color: var(--primary-color);
  opacity: 0.9;
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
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
  transition: all 0.2s ease;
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
  color: var(--text-tertiary-color);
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
  box-shadow: none;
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
}

.profile-tabs :deep(.el-tabs__item) {
  font-size: 15px;
  font-weight: 500;
  color: var(--text-secondary-color);
  padding: 12px 24px;
  transition: all 0.2s ease;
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
  transition: all 0.3s ease;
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
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s ease;
  background-color: var(--card-background);
}

.article-item:hover,
.collection-item:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
  border-color: var(--border-color);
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
  transition: color 0.3s ease;
  word-break: break-word;
}

.article-title:hover,
.collection-title:hover {
  color: var(--primary-color);
}

.article-status {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  margin-top: 8px;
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

.article-meta,
.collection-meta {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-bottom: 12px;
  color: var(--text-tertiary-color);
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
  color: var(--primary-color);
}

.meta-icon {
  font-size: 12px;
  color: var(--text-tertiary-color);
  transition: color 0.2s ease;
}

.meta-item:hover .meta-icon {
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

.security-section {
  padding: 0;
}

.security-container {
  background-color: var(--card-background);
  border-radius: 8px;
  padding: 24px 30px;
  border: 1px solid var(--border-color);
}

.security-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 0;
  transition: all 0.2s ease;
}

.security-item:hover {
  background-color: #fafafa;
  border-radius: 6px;
  padding: 20px 12px;
  margin: 0 -12px;
}

.item-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.item-title {
  margin: 0;
  font-size: 15px;
  font-weight: 500;
  color: var(--text-color);
}

.item-desc {
  margin: 0;
  font-size: 13px;
  color: var(--text-tertiary-color);
  line-height: 1.5;
}

.item-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.item-status {
  font-size: 14px;
  color: var(--text-tertiary-color);
}

.security-divider {
  height: 1px;
  background-color: var(--border-color);
  margin: 0 -12px;
}

.empty-articles,
.empty-collections {
  text-align: center;
  padding: 60px 0;
  color: var(--text-tertiary-color);
  background-color: var(--card-background);
  border-radius: 8px;
  border: 1px solid var(--border-color);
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

  .edit-btn {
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

  .article-header {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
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

  .security-container {
    padding: 20px;
  }

  .security-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
    padding: 16px 0;
  }

  .item-actions {
    width: 100%;
    justify-content: space-between;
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

  .security-container {
    padding: 16px;
  }

  .security-item:hover {
    padding: 16px 8px;
    margin: 0 -8px;
  }
}

/* 分页容器样式 */
.pagination-container {
  margin-top: 24px;
  display: flex;
  justify-content: center;
  padding: 16px 0;
  border-top: 1px solid var(--border-color);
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

@media (max-width: 768px) {
  .pagination-container {
    margin-top: 20px;
    padding: 12px 0;
  }

  .profile-tabs :deep(.el-pagination) {
    flex-wrap: wrap;
    gap: 6px;
  }

  .profile-tabs :deep(.el-pagination__sizes) {
    margin-right: 0;
  }

  .profile-tabs :deep(.el-pagination__jump) {
    margin-left: 0;
  }
}

/* 举报相关样式 */
.reports-section {
  padding: 0;
}

.reports-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.report-item {
  border: 1px solid var(--border-color);
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s ease;
  background-color: var(--card-background);
}

.report-item:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
  border-color: var(--border-color);
}

.report-header {
  margin-bottom: 12px;
}

.report-article-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-color);
  margin: 0;
  line-height: 1.5;
  transition: color 0.3s ease;
  word-break: break-word;
}

.report-article-title:hover {
  color: var(--primary-color);
}

.report-status {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  margin-top: 8px;
}

.status-pending {
  background-color: #fffbe6;
  color: #faad14;
}

.status-processed {
  background-color: #f0f9ff;
  color: #1890ff;
}

.status-ignored {
  background-color: #f5f7fa;
  color: #909399;
}

.report-meta {
  display: flex;
  align-items: center;
  gap: 24px;
  margin-bottom: 16px;
  color: var(--text-tertiary-color);
  font-size: 13px;
  flex-wrap: wrap;
}

.report-description,
.report-handle-result {
  margin: 16px 0;
  padding: 16px;
  background-color: var(--card-background);
  border-radius: 6px;
  border-left: 4px solid var(--border-color);
}

.section-title {
  margin: 0 0 8px 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-color);
}

.description-content,
.result-content {
  margin: 0;
  font-size: 14px;
  color: var(--text-secondary-color);
  line-height: 1.6;
  word-break: break-word;
}

.result-content {
  color: var(--text-color);
}

.report-actions {
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--border-color);
}
</style>
