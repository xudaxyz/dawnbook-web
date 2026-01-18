<template>
  <div class="article-detail-page">
    <!-- 头部组件 -->
    <Header/>

    <!-- 中间正文区域 -->
    <main class="article-detail-main">
      <div class="article-detail-container">
        <!-- 左侧文章内容区域 -->
        <div class="article-content-main">
          <!-- 文章内容区域 -->
          <!-- 文章内容 -->
          <div class="article-content-container" v-if="article">
            <!-- 文章内容容器, 包含固定操作按钮和正文内容 -->
            <div class="article-content-wrapper">
              <!-- 左侧固定操作按钮 -->
              <div class="fixed-actions">
                <div class="action-btn like-btn" @click="handleLike">
                  <font-awesome-icon
                      :icon="article.isLiked ? ['fas', 'thumbs-up'] : ['far', 'thumbs-up']"
                      :class="{ 'active': article.isLiked }"
                      class="icon-large"
                  ></font-awesome-icon>
                  <span class="action-text">{{ article.likeCount || 0 }}</span>
                </div>
                <div class="action-btn collect-btn" @click="handleCollect">
                  <font-awesome-icon
                      :icon="article.isCollected ? ['fas', 'star'] : ['far', 'star']"
                      :class="{ 'active': article.isCollected }"
                      class="icon-large"
                  ></font-awesome-icon>
                  <span class="action-text">{{ article.collectCount || 0 }}</span>
                </div>
                <div class="action-btn share-btn" @click="handleShare">
                  <font-awesome-icon
                      :icon="article.isShared ? ['fas', 'share-alt'] : ['fas', 'share-alt']"
                      :class="{ 'active': article.isShared }"
                      class="icon-large"
                  ></font-awesome-icon>
                  <span class="action-text">{{ article.shareCount || 0 }}</span>
                </div>
              </div>

              <!-- 文章正文内容 -->
              <div class="article-main-content">
                <!-- 文章标题 -->
                <h1 class="article-title">{{ article.title }}</h1>

                <!-- 作者信息栏 -->
                <div class="article-meta">
                  <div class="meta-left">
                    <router-link :to="`/user/${article.userId || article.id}`" class="user-name">{{ article.nickname || article.username || '' }}</router-link>
                    <el-tag size="small" type="primary">{{ article.original ? '原创' : '转载' }}</el-tag>
                    <span class="article-category">{{ article.categoryName }}</span>
                    <span class="publish-time">{{ formatDate(article.publishTime) }}</span>
                  </div>
                  <div class="meta-right">
                    <span class="stat-item">
                      <i class="icon icon-eye icon-with-margin"></i>
                      <span>{{ article.viewCount || 0 }} 浏览</span>
                    </span>
                    <span class="stat-item">
                      <i class="icon icon-comment icon-with-margin"></i>
                      <span>{{ article.commentCount || 0 }} 评论</span>
                    </span>
                    <span class="stat-item" @click="handleReport">
                      <font-awesome-icon
                          :icon="['fas', 'flag']"
                          class="icon-with-margin"
                      ></font-awesome-icon>
                      <span>举报</span>
                    </span>
                    <!-- 文章管理下拉菜单, 仅作者可见-->
                    <el-dropdown
                        v-if="authStore.isLoggedIn && authStore.userInfo && authStore.userInfo.id === article.userId"
                        trigger="click">
                      <el-button type="primary" size="small" class="edit-article-btn">
                        管理
                        <font-awesome-icon :icon="['fas', 'chevron-down']"/>
                      </el-button>
                      <template #dropdown>
                        <el-dropdown-menu>
                          <el-dropdown-item @click="editArticle">
                            修改
                          </el-dropdown-item>
                          <el-dropdown-item @click="deleteArticle" danger>
                            删除
                          </el-dropdown-item>
                        </el-dropdown-menu>
                      </template>
                    </el-dropdown>
                  </div>
                </div>

                <!-- 文章封面图 -->
                <div class="article-cover" v-if="article.coverImage && article.coverImage !== '' && article.coverImage !== null">
                  <img :src="article.coverImage" :alt="article.title" class="cover-image" />
                </div>

                <!-- 正文内容 -->
                <div class="article-body vditor-reset" v-html="htmlContent" ref="articleBodyRef"></div>
                <!-- 文章标签 -->
                <div class="article-tags">
                  <el-tag v-for="tag in article.tagList" :key="tag.id" size="default" effect="plain">
                    {{ tag.name }}
                  </el-tag>
                </div>
              </div>
            </div>
          </div>
          <div v-else class="loading-container">
            <el-skeleton :rows="15" animated/>
          </div>

          <!-- 评论组件 -->
          <div class="comments-section">
            <Comments :article-id="articleId || []" :comment-count="article?.commentCount || 0"/>
          </div>
        </div>

        <!-- 右侧作者相关信息区域-->
        <div class="article-sidebar">
          <!-- 作者信息卡片-->
          <div class="sidebar-card user-card">
            <el-skeleton :loading="userLoading" :rows="3" animated>
              <div class="user-avatar">
                <!-- 使用默认头像当用户头像为null或空字符串时 -->
                <el-avatar :size="80" :src="article?.avatar"></el-avatar>
              </div>
              <div class="user-details">
                <!-- 显示用户名或昵称, 如果有昵称优先显示昵称-->
                <h3 class="user-name">
                  <router-link :to="`/user/${article?.userId || article?.id}`">{{ article?.nickname || article?.username || '未知用户' }}</router-link>
                </h3>
                <p class="user-bio">{{ article?.profile || '暂无简介' }}</p>
                <el-button
                    type="primary"
                    size="small"
                    class="follow-btn"
                    @click="handleFollow"
                    :loading="followLoading"
                    :disabled="!article"
                >
                  {{ isFollowing ? '已关注' : '关注' }}
                </el-button>
              </div>
            </el-skeleton>
          </div>

          <!-- 作者统计信息-->
          <div class="sidebar-card stats-card">
            <ElSkeleton :loading="userLoading" :rows="3" animated>
              <div class="stats-container">
                <div class="stats-item">
                  <span class="stats-label">文章</span>
                  <span class="stats-value">{{ formatNumber(article?.articleCount || 0) }}</span>
                </div>
                <div class="stats-item">
                  <span class="stats-label">粉丝</span>
                  <span class="stats-value">{{ formatNumber(article?.fansCount || 0) }}</span>
                </div>
                <div class="stats-item">
                  <span class="stats-label">关注</span>
                  <span class="stats-value">{{ formatNumber(article?.followCount || 0) }}</span>
                </div>
              </div>
            </ElSkeleton>
          </div>

          <!-- 相关文章 -->
          <div class="sidebar-card related-card">
            <h3 class="sidebar-title">相关文章</h3>
            <div v-if="relatedArticles" class="related-articles">
              <div v-for="item in relatedArticles" :key="item.id" class="related-article-item">
                <a :href="`/article/${item.id}`" class="related-article-link" target="_blank">
                  <h4 class="related-article-title">{{ item.title }}</h4>
                  <p class="related-article-meta">
                    <span class="related-date">{{ formatDate(item.publishTime) }}</span>
                    <span class="related-views">{{ item.viewCount || 0 }} 浏览</span>
                    <span class="related-views">{{ item.commentCount || 0 }} 评论</span>
                  </p>
                </a>
              </div>
            </div>
            <div v-else class="no-related-articles">
              <p>暂无相关文章</p>
            </div>
          </div>

          <!-- 文章目录 -->
          <div class="sidebar-card toc-card" v-if="tocItems.length > 0">
            <h3 class="sidebar-title">文章目录</h3>
            <div class="toc-content">
              <ul class="toc-list">
                <li
                    v-for="item in tocItems"
                    :key="item.id"
                    class="toc-item"
                    :class="{ 'active': activeTocId === item.id }"
                    :style="{ paddingLeft: `${(item.level - 1) * 16}px` }"
                    @click="scrollToHeading(item.id)"
                >
                  {{ item.text }}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- 底部组件 -->
    <Footer/>
  </div>

  <!-- 举报文章对话框-->
  <el-dialog
      v-model="showReportDialog"
      title="举报文章"
      width="600px"
      destroy-on-close
      center
    :close-on-click-modal="false"
  >
    <el-form :model="reportForm" :rules="reportRules" ref="reportFormRef">
      <el-form-item label="举报原因" prop="reportReason" required>
        <el-select 
          v-model="reportForm.reportReason" 
          placeholder="请选择举报原因"
          @change="onReasonChange"
          class="report-reason-select"
        >
          <el-option
              v-for="reason in reportReasons"
              :key="reason.value"
              :label="reason.label"
              :value="reason.value"
          >
            <div class="report-option-content">
              <div class="report-option-label">{{ reason.label }}</div>
              <div class="report-option-desc">{{ reason.desc }}</div>
            </div>
          </el-option>
        </el-select>
        <div class="current-reason-desc" v-if="selectedReasonDesc">{{ selectedReasonDesc }}</div>
      </el-form-item>
      <el-form-item label="详细描述" prop="reportDescription">
        <el-input
            v-model="reportForm.reportDescription"
            type="textarea"
            :rows="6"
            placeholder="请详细描述您的举报原因, 以便我们更好地处理"
            maxlength="500"
            show-word-limit
        ></el-input>
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="showReportDialog = false">取消</el-button>
        <el-button type="primary" @click="submitReport" :loading="reportLoading">提交举报</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import {ref, computed, watchEffect, nextTick} from 'vue'
import {useRoute, useRouter} from 'vue-router'
import {
  ElMessage,
  ElTag,
  ElAvatar,
  ElInput,
  ElButton,
  ElSkeleton,
  ElDropdown,
  ElDropdownMenu,
  ElDropdownItem
} from 'element-plus'
import Header from '../../components/common/Header.vue'
import Footer from '../../components/common/Footer.vue'
import Comments from '../../components/article/Comments.vue'
import {useAuthStore} from '@/stores/auth.js'
import {articleApi, userApi, articleLikeApi, articleCollectionApi, articleShareApi, articleReportApi} from '@/api/index.js'
import {formatDate} from "@/utils/date/index.js";

// 动态导入Vditor, 优化首屏加载速度
// 引入Vditor样式文件以支持文章内容的正确显示
import '../../assets/vditor/index.css'
import '../../assets/vditor/vditor-light.css'

const route = useRoute()
const router = useRouter()
const article = ref(null)
const loading = ref(true)
const userLoading = ref(false)
const relatedArticles = ref([])
const articleId = computed(() => route.params.id)
const htmlContent = ref('') // 用于存储转换后的HTML内容

// 目录导航相关
const tocItems = ref([]) // 目录项列表
const activeTocId = ref('') // 当前激活的目录ID
const articleBodyRef = ref(null) // 文章内容引用
const headingObserver = ref(null) // 标题观察者

// 关注状态
const isFollowing = ref(false)
const followLoading = ref(false)

// 使用登录状态管理composable
const authStore = useAuthStore()

// 将Markdown转换为HTML
const renderVditorMarkdown = async (mdContent) => {
  if (!mdContent) return ''
  try {
    // 动态导入Vditor, 只在需要时加载
    const Vditor = await import('vditor')
    return await Vditor.default.md2html(mdContent, {
      markdown: {
        mark: true, // 标记语法支持
        footnotes: true, // 脚注支持
        autoSpace: true, // 中英文自动加空格
        codeSyntaxHighlight: true, // 代码语法高亮(核心)
        listItemAlign: true, // 列表对齐
        fixTermTypo: true, // 修正术语拼写
        sanitize: true, // 防XSS注入(安全必备)
        heading: true, // 标题渲染
      }
    })
  } catch (error) {
    console.error('Markdown转换失败:', error)
    return mdContent
  }
}

// 提取文章标题生成目录
const extractToc = () => {
  if (!articleBodyRef.value) return

  const headings = articleBodyRef.value.querySelectorAll('h1, h2, h3, h4, h5, h6')
  const items = []

  headings.forEach((heading, index) => {
    const id = `heading-${index}`
    const level = parseInt(heading.tagName.charAt(1))
    const text = heading.textContent.trim()

    // 为标题添加ID
    heading.id = id

    items.push({
      id,
      text,
      level
    })
  })

  tocItems.value = items

  // 初始化标题观察者
  initHeadingObserver()
}

// 滚动到指定标题
const scrollToHeading = (id) => {
  const heading = document.getElementById(id)
  if (heading) {
    heading.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    })
  }
}

// 初始化标题观察观察者
const initHeadingObserver = () => {
  if (headingObserver.value) {
    headingObserver.value.disconnect()
  }

  const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            activeTocId.value = entry.target.id
          }
        })
      },
      {
        root: null,
        rootMargin: '-80px 0px -80% 0px',
        threshold: 0.1
      }
  )

  if (articleBodyRef.value) {
    const headings = articleBodyRef.value.querySelectorAll('h1, h2, h3, h4, h5, h6')
    headings.forEach(heading => {
      observer.observe(heading)
    })
  }

  headingObserver.value = observer
}


watchEffect(() => {
  if (htmlContent.value && articleBodyRef.value) {
    nextTick(() => {
      extractToc()
    })
  }
})

// 格式化数字, 超过1万显示为1.xx万
const formatNumber = (num) => {
  const number = Number(num) || 0

  if (number >= 10000) {
    // 保留1位小数
    return (number / 10000).toFixed(1) + '万'
  } else {
    return number.toString()
  }
}

// 编辑文章
const editArticle = () => {
  // 跳转到写文章页面, 并带上文章ID参数
  router.push({
    path: '/write-article',
    query: {id: articleId.value}
  })
}

// 删除文章
const deleteArticle = async () => {
  try {
    const result = await articleApi.deleteArticle(articleId.value)
    if (result.code === 200) {
      ElMessage.success('文章删除成功')
      // 删除成功后跳转到首页
      await router.push('/')
    } else {
      ElMessage.error(result.message || '删除失败')
    }
  } catch (error) {
    ElMessage.error('删除文章失败')
  }
}

// 点赞文章
const handleLike = async () => {
  if (!authStore.ensureLoggedIn()) {
    return
  }

  try {
    let result
    if (article.value.isLiked) {
      // 取消点赞
      result = await articleLikeApi.unlikeArticle(articleId.value)
    } else {
      // 点赞
      result = await articleLikeApi.likeArticle(articleId.value)
    }

    if (result.code === 200) {
      article.value.isLiked = !article.value.isLiked
      article.value.likeCount = (article.value.likeCount || 0) + (article.value.isLiked ? 1 : -1)
      ElMessage.success(result.message)
    } else {
      ElMessage.error(result.message || '操作失败')
    }
  } catch (error) {
    ElMessage.error(error.message || '点赞失败, 请稍后重试')
  }
}

// 收藏文章
const handleCollect = async () => {
  if (!authStore.ensureLoggedIn()) {
    return
  }

  try {
    let result
    if (article.value.isCollected) {
      // 取消收藏
      result = await articleCollectionApi.unCollectArticle(articleId.value)
    } else {
      // 收藏
      result = await articleCollectionApi.collectArticle(articleId.value)
    }

    if (result.code === 200) {
      article.value.isCollected = !article.value.isCollected
      article.value.collectCount = (article.value.collectCount || 0) + (article.value.isCollected ? 1 : -1)
      ElMessage.success(result.message)
    } else {
      ElMessage.error(result.message || '操作失败')
    }
  } catch (error) {
    ElMessage.error('收藏失败, 请稍后重试')
  }
}

// 分享文章
const handleShare = async () => {
  if (!authStore.ensureLoggedIn()) {
    return
  }

  try {
    let result
    if (article.value.isShared) {
      // 取消转发
      result = await articleShareApi.unshareArticle(articleId.value)
    } else {
      // 转发
      result = await articleShareApi.shareArticle(articleId.value)
    }

    if (result.code === 200) {
      // 更新本地文章的分享数
      article.value.isShared = !article.value.isShared
      article.value.shareCount = (article.value.shareCount || 0) + (article.value.isShared ? 1 : -1)
      ElMessage.success(result.message)
      if (result.message === '转发成功') {
        // 实现复制链接功能
        const articleUrl = `${window.location.origin}/article/${articleId.value}`
        await navigator.clipboard.writeText(articleUrl)
        ElMessage.success('链接已复制到剪贴板')
      }
    } else {
      ElMessage.error(result.message || '分享失败')
    }
  } catch (error) {
    ElMessage.error('分享失败, 请稍后重试')
  }
}

// 举报文章
const showReportDialog = ref(false)
const reportFormRef = ref(null)
const reportLoading = ref(false)
const selectedReasonDesc = ref('')
const reportReasons = [
  {value: '0', label: '违规内容', desc: '包含暴力、色情、赌博等违法违规内容'},
  {value: '1', label: '广告垃圾', desc: '包含虚假广告、恶意推广、垃圾信息'},
  {value: '2', label: '政治敏感', desc: '包含敏感政治内容或不当言论'},
  {value: '3', label: '抄袭侵权', desc: '未经授权抄袭他人作品'},
  {value: '4', label: '诈骗信息', desc: '包含欺诈、钓鱼等恶意内容'},
  {value: '5', label: '其他', desc: '其他违反社区规则的内容'}
]

// 举报表单数据
const reportForm = ref({
  reportReason: '',
  reportDescription: ''
})

// 举报表单验证规则
const reportRules = {
  reportReason: [
    { required: true, message: '请选择举报原因', trigger: 'change' }
  ],
  reportDescription: [
    { max: 500, message: '举报描述不能超过500个字符', trigger: 'blur' }
  ]
}

// 打开举报对话框
const handleReport = () => {
  if (!authStore.ensureLoggedIn()) {
    return
  }
  // 重置表单
  reportForm.value = {
    reportReason: '',
    reportDescription: ''
  }
  selectedReasonDesc.value = ''
  if (reportFormRef.value) {
    reportFormRef.value.resetFields()
  }
  showReportDialog.value = true
}

// 举报原因变化处理
const onReasonChange = (value) => {
  const selectedReason = reportReasons.find(reason => reason.value === value)
  if (selectedReason) {
    selectedReasonDesc.value = selectedReason.desc
  } else {
    selectedReasonDesc.value = ''
  }
}

// 提交举报
const submitReport = async () => {
  // 表单验证
  await reportFormRef.value.validate(async (valid) => {
    if (!valid) {
      return
    }

    reportLoading.value = true
    try {
      const result = await articleReportApi.submitReport(
          articleId.value,
          parseInt(reportForm.value.reportReason),
          reportForm.value.reportDescription
      )

      if (result.code === 200) {
        ElMessage.success({
          message: '举报提交成功, 我们会尽快处理',
          duration: 3000,
          showClose: true
        })
        showReportDialog.value = false
      } else {
        ElMessage.error({
          message: result.message || '举报提交失败, 请稍后重试',
          duration: 3000,
          showClose: true
        })
      }
    } catch (error) {
      ElMessage.error({
        message: '举报提交失败, 请稍后重试',
        duration: 3000,
        showClose: true
      })
    } finally {
      reportLoading.value = false
    }
  })
}

// 关注/取消关注用户
const handleFollow = async () => {
  if (!authStore.ensureLoggedIn()) {
    return
  }

  try {
    followLoading.value = true

    let result
    if (isFollowing.value) {
      // 取消关注
      result = await userApi.unfollowUser(article.value.userId)
    } else {
      // 关注
      result = await userApi.followUser(article.value.userId)
    }

    if (result.code === 200) {
      isFollowing.value = !isFollowing.value
      ElMessage.success(isFollowing.value ? '关注成功' : '取消关注成功')
    } else {
      ElMessage.error(result.message || '操作失败')
    }
  } catch (error) {
    ElMessage.error(error.message || '关注操作失败, 请稍后再试')
  } finally {
    followLoading.value = false
  }
}

// 检查关注状态
const checkFollowStatus = async () => {
  if (!authStore.isLoggedIn || !article.value) {
    return
  }

  try {
    const result = await userApi.checkFollowStatus(article.value.userId)
    if (result.code === 200) {
      isFollowing.value = result.data
    }
  } catch (error) {

  }
}

// 加载文章详情
const loadArticleDetail = async () => {
  loading.value = true
  userLoading.value = true
  try {
    const result = await articleApi.getArticleDetail(articleId.value)
    // 检查返回结果格式
    if (result.code !== 200) {
      ElMessage.error(result.message || '加载失败: 数据格式错误')
      return
    }
    article.value = result.data
    relatedArticles.value = result.data.relatedArticles || [] // 当前用户的相关文章

    // 检查关注状态
    await checkFollowStatus()

    // 检查点赞和收藏状态
    if (authStore.isLoggedIn) {
      await checkLikeAndCollectStatus()
    }
  } catch (error) {
    ElMessage.error('加载文章详情失败')
  } finally {
    loading.value = false
    userLoading.value = false
  }
}

// 检查点赞和收藏状态
const checkLikeAndCollectStatus = async () => {
  if (!authStore.isLoggedIn || !article.value) {
    return
  }

  try {
    // 检查点赞状态
    const likeStatusResult = await articleLikeApi.checkLikeStatus(articleId.value)
    if (likeStatusResult.code === 200) {
      article.value.isLiked = likeStatusResult.data
    }

    // 检查收藏状态
    const collectStatusResult = await articleCollectionApi.checkCollectStatus(articleId.value)
    if (collectStatusResult.code === 200) {
      article.value.isCollected = collectStatusResult.data
    }

    // 检查转发状态
    const shareStatusResult = await articleShareApi.checkShareStatus(articleId.value)
    if (shareStatusResult.code === 200) {
      article.value.isShared = shareStatusResult.data
    }
  } catch (error) {
    console.error('检查点赞、收藏和转发状态失败:', error)
  }
}

// 监听路由参数变化, 重新加载文章详情
watchEffect(async () => {
  if (articleId.value) {
    // 优先获取文章详情
    await loadArticleDetail()
    // 转换Markdown为HTML
    if (article.value && article.value.content !== null) {
      htmlContent.value = await renderVditorMarkdown(article.value.content)
    } else {
      htmlContent.value = ''
    }
  }
})
</script>

<style scoped>
.article-detail-page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: #f5f7fa;
}

.article-detail-main {
  flex: 1;
  padding: 20px 0;
}

.article-detail-container {
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
  padding: 0 20px;
  display: flex;
  flex-direction: row;
  gap: 24px;
}

.article-content-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.article-cover {
  width: 100%;
  margin-bottom: 24px;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.cover-image {
  width: 100%;
  height: auto;
  max-height: 400px;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.article-title {
  font-size: 28px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 20px;
  line-height: 1.5;
}

.article-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  margin-bottom: 10px;
  padding-bottom: 5px;
  border-bottom: 1px solid #e7eaea;
  font-size: 14px;
  color: #606266;
  width: 100%;
}

.meta-left, .meta-right {
  display: flex;
  align-items: center;
}

.meta-left > * {
  margin-right: 12px;
}

.meta-right > * {
  margin-left: 12px;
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

.stat-item {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #606266;
  cursor: pointer;
  transition: color 0.2s ease;
}

.stat-item:hover {
  color: var(--el-color-primary);
}

.stat-item:hover .icon-with-margin {
  color: var(--el-color-primary);
}

.icon {
  color: #c0c4cc;
  font-size: 16px;
}

.article-tags {
  margin: 0 12px 12px 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.article-body {
  font-size: 16px;
  line-height: 2;
  color: #303133;
  margin-bottom: 40px;
}

/* 文章内容容器 */
.article-content-container {
  display: flex;
  gap: 20px;
}

/* 右侧边栏目录样式 */
.toc-card {
  background-color: #ffffff;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  padding: 20px;
  margin-bottom: 10px;
}

.toc-card .sidebar-title {
  font-size: 18px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #ebeef5;
}

.toc-content {
  max-height: 500px;
  overflow-y: auto;
}

.toc-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.toc-item {
  padding: 6px 0;
  cursor: pointer;
  font-size: 14px;
  color: #606266;
  transition: all 0.3s ease;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.toc-item:hover {
  color: #1890ff;
}

.toc-item.active {
  color: #1890ff;
  font-weight: 500;
}

/* 文章主要内容样式 */
.article-main-content {
  flex: 1;
  min-width: 0;
  position: relative;
}

.article-content-wrapper {
  display: flex;
  gap: 20px;
  align-items: flex-start;
  width: 100%;
}

.fixed-actions {
  position: sticky;
  top: 100px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  z-index: 100;
  background: transparent;
  padding: 10px 5px;
  border-radius: 0;
  box-shadow: none;
  backdrop-filter: none;
  flex-shrink: 0;
  min-width: 60px;
  margin-left: 0;
  margin-right: 15px;
}

.action-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  padding: 8px;
  border-radius: 6px;
  transition: all 0.2s ease;
  min-width: 50px;
}

.action-btn:hover {
  background-color: #f5f5f5;
  transform: translateY(0);
}

.icon-large {
  font-size: 18px;
  color: #888;
  transition: all 0.2s ease;
}

.action-btn:hover .icon-large {
  transform: scale(1.05);
  color: #1890ff;
}

.action-btn .icon-large.active {
  color: #1890ff;
}

.action-text {
  font-size: 14px;
  font-weight: 500;
  color: #666;
  line-height: 1;
}

.action-label {
  font-size: 11px;
  color: #999;
  text-align: center;
  line-height: 1;
}

@media (max-width: 768px) {
  .fixed-actions {
    display: none;
  }
}

.article-body h1,
.article-body h2,
.article-body h3,
.article-body h4,
.article-body h5,
.article-body h6 {
  margin: 32px 0 16px;
  font-weight: 600;
  color: #2c3e50;
}

.article-body h1 {
  font-size: 24px;
}

.article-body h2 {
  font-size: 22px;
}

.article-body h3 {
  font-size: 20px;
}

.article-body h4 {
  font-size: 18px;
}

.article-body h5 {
  font-size: 16px;
}

.article-body h6 {
  font-size: 14px;
}

.article-body p {
  margin-bottom: 20px;
  text-align: justify;
}

.article-body ul,
.article-body ol {
  margin-bottom: 20px;
  padding-left: 28px;
}

.article-body li {
  margin-bottom: 10px;
}

.article-body img {
  max-width: 100%;
  height: auto;
  display: block;
  margin: 24px auto;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.article-sidebar {
  width: 300px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.sidebar-card {
  background-color: #ffffff;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  padding: 20px;
  margin-bottom: 10px;
}

.sidebar-card:last-child {
  margin-bottom: 0;
}

.sidebar-title {
  font-size: 18px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #ebeef5;
}

.user-avatar {
  display: flex;
  justify-content: center;
  margin-bottom: 12px;
}

.user-details {
  text-align: center;
}

.user-name {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.user-bio {
  font-size: 14px;
  color: #606266;
  margin-bottom: 16px;
  line-height: 1.6;
  text-align: center;
}

.follow-btn {
  width: 100%;
}

.stats-card {
  background-color: #ffffff;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  padding: 0 20px;
}

.stats-container {
  display: flex;
  justify-content: space-around;
  align-items: center;
  width: 100%;
}

.stats-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 33.33%;
  padding: 10px 0;
}

.stats-label {
  color: #606266;
  font-size: 14px;
  margin-bottom: 4px;
}

.stats-value {
  color: #303133;
  font-weight: 500;
  font-size: 18px;
}

.related-articles {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.related-article-item {
  border-bottom: 1px dotted #ebeef5;
}

.related-article-item:last-child {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.related-article-link {
  text-decoration: none;
  color: #303133;
  transition: color 0.3s;
}

.related-article-link:hover {
  color: #409eff;
}

.related-article-title {
  font-size: 14px;
  font-weight: 500;
  line-height: 1.6;
  margin-bottom: 8px;
  display: -webkit-box;
  line-clamp: 2;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.related-article-meta {
  font-size: 12px;
  color: #909399;
  display: flex;
  justify-content: space-between;
}

.loading-container {
  background-color: #ffffff;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  padding: 24px;
}

.no-related-articles {
  text-align: center;
  padding: 40px 0;
  color: #909399;
  font-size: 14px;
}

.comments-section {
  margin-top: 32px;
  padding: 24px 5px;
  background-color: #ffffff;
  border-radius: 12px;
  transition: all 0.3s ease;
  width: 100%;
}

@media (max-width: 1024px) {
  .article-detail-container {
    gap: 16px;
  }

  .article-sidebar {
    width: 250px;
  }

  .article-title {
    font-size: 26px;
  }
}

@media (max-width: 768px) {
  .article-detail-container {
    flex-direction: column;
    padding: 0 15px;
  }

  .article-sidebar {
    width: 100%;
  }

  .article-title {
    font-size: 24px;
  }

  .article-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .meta-left, .meta-right {
    width: 100%;
    justify-content: space-between;
  }

  .meta-left > * {
    margin-right: 8px;
  }

  .meta-right > * {
    margin-left: 8px;
  }
}
/* 举报对话框样式优化 */
:deep(.el-dialog__body) {
  padding: 30px;
}

:deep(.el-form-item) {
  margin-bottom: 25px;
}

:deep(.el-form-item__label) {
  width: 100px;
  text-align: right;
  font-weight: 500;
  color: #303133;
}

:deep(.el-select),
:deep(.el-input) {
  width: 100%;
}

:deep(.el-dialog__footer) {
  padding: 20px 30px;
  border-top: 1px solid #ebeef5;
}

/* 举报原因选择器样式 */
.report-reason-select {
  width: 100%;
}

:deep(.el-select-dropdown__item) {
  padding: 12px 16px;
}

.report-option-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.report-option-label {
  font-weight: 500;
  color: #303133;
  font-size: 14px;
}

.report-option-desc {
  color: #909399;
  font-size: 12px;
  line-height: 1.4;
}

.current-reason-desc {
  margin-top: 8px;
  color: #606266;
  font-size: 13px;
  padding: 8px 12px;
  background-color: #f5f7fa;
  border-radius: 4px;
  border-left: 3px solid #409eff;
}

:deep(.el-textarea__inner) {
  resize: vertical;
  min-height: 120px;
}

:deep(.el-input__count) {
  color: #909399;
  font-size: 12px;
}
</style>
