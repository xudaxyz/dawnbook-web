<template>
  <el-dialog 
    :model-value="visible" 
    @update:model-value="$emit('update:visible', $event)"
    title="文章详情"
    width="75%"
    :close-on-click-modal="false"
    :show-close="true"
    :destroy-on-close="true"
    class="article-detail-dialog"
  >
    <div v-if="article" class="article-detail">
      <!-- 文章头部信息 -->
      <div class="article-header">
        <h3 class="article-title-detail">{{ article.title }}</h3>
        <div class="article-meta">
          <span class="meta-item">
            <font-awesome-icon :icon="['fas', 'user']" /> 
            {{ article.nickname || '未知' }}
          </span>
          <span class="meta-item">
            <font-awesome-icon :icon="['fas', 'calendar-alt']" /> 
            {{ formatDate(article.createTime) }}
          </span>
          <span class="meta-item" v-if="article.categoryName">
            <font-awesome-icon :icon="['fas', 'folder']" />
            {{ article.categoryName }}
          </span>
          <span class="meta-item">
            <font-awesome-icon :icon="['fas', 'file-alt']" /> 
            {{ countWords(article.content) }}字
          </span>
        </div>
      </div>
      
      <!-- 文章标签 -->
      <div class="article-tags" v-if="article.tagList && article.tagList.length > 0">
        <el-tag 
          v-for="tag in article.tagList"
          :key="tag.id"
          size="small"
          effect="plain"
        >
          {{ tag.name }}
        </el-tag>
      </div>
      
      <!-- 文章内容 -->
      <div class="article-content" v-html="article.content || ''"></div>
    </div>
    
    <!-- 加载状态 -->
    <div v-else-if="loading" class="loading-state">
      <font-awesome-icon :icon="['fas', 'spinner']" class="fa-spin" />
      <span>加载中...</span>
    </div>
    
    <!-- 错误状态 -->
    <div v-else class="error-state">
      <font-awesome-icon :icon="['fas', 'exclamation-circle']" />
      <span>加载失败,请重试</span>
    </div>
    
    <template #footer>
        <div class="dialog-footer">
          <el-button type="success" @click="article && handleAudit(article.id, 2)">
            <font-awesome-icon :icon="['fas', 'check']" /> 通过
          </el-button>
          <el-button type="danger" @click="article && handleReject(article.id)">
            <font-awesome-icon :icon="['fas', 'ban']" /> 拒绝
          </el-button>
          <el-button @click="$emit('update:visible', false)">
            <font-awesome-icon :icon="['fas', 'times']" /> 关闭
          </el-button>
        </div>
      </template>
  </el-dialog>

  <!-- 拒绝原因弹窗 -->
  <el-dialog v-model="rejectVisible" title="拒绝原因" width="50%" :close-on-click-modal="false">
    <el-form :model="rejectForm" label-position="top">
      <el-form-item required>
        <el-input
            v-model="rejectForm.reason"
            type="textarea"
            :rows="4"
            placeholder="请输入拒绝原因"
            maxlength="200"
            show-word-limit
        ></el-input>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="rejectVisible = false">取消</el-button>
        <el-button type="danger" @click="confirmReject">确认拒绝</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { articleApi } from '@/api/index.js'
import { formatDate } from '@/utils/date/index.js'

// Props
const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  articleId: {
    type: [Number, String],
    default: null
  }
})

// Emits
const emit = defineEmits(['update:visible', 'audit-success'])

// 响应式数据
const loading = ref(false)
const article = ref(null)
const rejectVisible = ref(false)
const rejectForm = ref({
  reason: ''
})
const currentArticleId = ref(null)

// 监听articleId变化, 加载文章详情
watch(() => props.articleId, async (newId) => {
  if (newId && props.visible) {
    await loadArticleDetail(newId)
  }
}, { immediate: true })

// 监听visible变化
watch(() => props.visible, (newVisible) => {
  if (!newVisible) {
    // 弹窗关闭时清空数据
    article.value = null
  } else if (props.articleId) {
    // 弹窗打开且有articleId时加载数据
    loadArticleDetail(props.articleId)
  }
})


// 加载文章详情
const loadArticleDetail = async (id) => {
  loading.value = true
  try {
    const response = await articleApi.getArticleDetail(id)
    console.log(response)
    article.value = response.data
  } catch (error) {
    ElMessage.error(error.message || '获取文章详情失败')
    console.error('获取文章详情失败:', error)
  } finally {
    loading.value = false
  }
}


// 审核文章
const handleAudit = async (articleId, status) => {
  try {
    await ElMessageBox.confirm('确定要通过这篇文章吗？', '审核确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'success'
    })
    
    loading.value = true
    const auditData = {
      status: status,
      reason: ''
    }
    await articleApi.auditArticle(articleId, auditData)
    ElMessage.success('审核通过')
    emit('update:visible', false)
    emit('audit-success')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('审核失败')
      console.error('审核失败:', error)
    }
  } finally {
    loading.value = false
  }
}

// 拒绝审核
const handleReject = (articleId) => {
  currentArticleId.value = articleId
  rejectForm.value.reason = ''
  rejectVisible.value = true
}

// 确认拒绝
const confirmReject = async () => {
  if (!rejectForm.value.reason) {
    ElMessage.warning('请输入拒绝原因')
    return
  }
  const auditData = {
    status: 3, // 已下架状态
    reason: rejectForm.value.reason
  }
  
  try {
    loading.value = true
    await articleApi.auditArticle(currentArticleId.value, auditData)
    ElMessage.success('拒绝成功')
    rejectVisible.value = false
    emit('update:visible', false)
    emit('audit-success')
  } catch (error) {
    ElMessage.error('拒绝失败')
    console.error('拒绝失败:', error)
  } finally {
    loading.value = false
  }
}

// 字数统计功能
const countWords = (content) => {
  if (!content) return 0
  // 移除HTML标签后统计字数
  const text = content.replace(/<[^>]*>/g, '')
  return text.length
}
</script>

<style scoped>
.article-detail {
  padding: 20px 0;
}

.article-header {
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #e5e7eb;
}

.article-title-detail {
  margin-bottom: 15px;
  color: #1f2937;
  font-size: 24px;
  font-weight: 700;
  line-height: 1.3;
}

.article-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 15px;
  color: #6b7280;
  font-size: 14px;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 5px;
}

.article-tags {
  margin: 10px 0;
}

.article-tags .el-tag {
  margin-right: 8px;
  margin-bottom: 8px;
}

.article-content {
  line-height: 1.8;
  color: #374151;
  white-space: pre-wrap;
  padding: 20px;
  background-color: #f9fafb;
  border-radius: 8px;
  min-height: 200px;
  max-height: 300px;
  overflow-y: auto;
}

/* 自定义滚动条 */
.article-content::-webkit-scrollbar {
  width: 6px;
}

.article-content::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.article-content::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.article-content::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

.loading-state,
.error-state {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  gap: 10px;
  color: #6b7280;
  font-size: 16px;
}

.loading-state .fa-spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-start;
  gap: 10px;
}

.dialog-footer .el-button {
  display: flex;
  align-items: center;
  gap: 5px;
}

/* 自定义对话框样式 */
.article-detail-dialog {
  max-height: 90vh;
}

.article-detail-dialog .el-dialog__body {
  max-height: 60vh;
  overflow-y: auto;
  padding: 20px;
}
</style>
