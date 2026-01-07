<template>
  <div class="admin-article-audit">
    <h1 class="admin-page-title">文章审核</h1>
    
    <!-- 搜索和筛选栏 -->
    <el-card shadow="hover" class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="标题">
          <el-input
            v-model="searchForm.title"
            placeholder="请输入文章标题"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="用户名">
          <el-input
            v-model="searchForm.username"
            placeholder="请输入用户名"
            clearable
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="昵称">
          <el-input
              v-model="searchForm.nickname"
              placeholder="请输入用户昵称"
              clearable
              style="width: 150px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
        <el-form-item v-if="selectedArticles.length > 0">
          <el-button
              type="success"
              @click="handleBatchAudit"
              :loading="loading"
          >
            批量通过
          </el-button>
          <el-button
              type="danger"
              @click="handleBatchReject"
              :loading="loading"
          >
            批量拒绝
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
    
    <!-- 文章列表 -->
    <el-card shadow="hover" class="content-card">
      <el-table
          :data="articles"
          stripe
          style="width: 100%"
          @selection-change="handleSelectionChange"
          v-loading="loading"
          element-loading-text="加载中..."
      >
        <el-table-column type="selection" width="45" />
        <el-table-column type="index" label="序号" width="55" />
        <el-table-column prop="title" label="标题" min-width="250" width="350">
          <template #default="scope">
            <div class="article-title" @click="handleView(scope.row.id)">
              {{ scope.row.title }}
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="username" label="用户名" width="120" >
          <template #default="scope">
            {{ scope.row.username || '未知' }}
          </template>
        </el-table-column>
        <el-table-column prop="nickname" label="用户昵称" width="120" >
          <template #default="scope">
            {{ scope.row.nickname || '未知' }}
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="150">
          <template #default="scope">
            {{ formatDate(scope.row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="300" header-align="center" fixed="right">
          <template #default="scope">
            <el-button
                type="primary"
                size="default"
                @click="handleView(scope.row.id)"
                style="margin-right: 8px"
            >
              <font-awesome-icon :icon="['fas', 'eye']" /> 查看
            </el-button>
            <el-button
                type="success"
                size="default"
                @click="handleAudit(scope.row.id, 1)"
                style="margin-right: 8px"
            >
              <font-awesome-icon :icon="['fas', 'check']" /> 通过
            </el-button>
            <el-button
                type="danger"
                size="default"
                @click="handleReject(scope.row.id)"
            >
              <font-awesome-icon :icon="['fas', 'times']" /> 拒绝
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pageNum"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
    
    <!-- 文章详情弹窗 -->
    <el-dialog v-model="detailVisible" title="文章详情" width="70%" :close-on-click-modal="false">
      <div v-if="currentArticle" class="article-detail">
        <h3>{{ currentArticle.title }}</h3>
        <div class="article-meta">
          <span>作者: {{ currentArticle.nickname || '未知' }}</span>
          <span>创建时间: {{ formatDate(currentArticle.createTime) }}</span>
        </div>
        <div class="article-content" v-html="currentArticle.content"></div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="detailVisible = false">关闭</el-button>
          <el-button type="success" @click="handleAudit(currentArticle.id, 1)">
            通过
          </el-button>
          <el-button type="danger" @click="handleReject(currentArticle.id)">
            拒绝
          </el-button>
        </div>
      </template>
    </el-dialog>
    
    <!-- 拒绝原因弹窗 -->
    <el-dialog v-model="rejectVisible" title="拒绝原因" width="50%" :close-on-click-modal="false">
      <el-form :model="rejectForm" label-position="top">
        <el-form-item label="拒绝原因" required>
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
  </div>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { articleApi } from '@/api/index.js'
import {formatDate} from "@/utils/date/index.js";

// 搜索表单
const searchForm = reactive({
  title: '',
  username: ''
})

// 响应式数据
const articles = ref([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)
const detailVisible = ref(false)
const rejectVisible = ref(false)
const currentArticle = ref(null)
const currentArticleId = ref(null)
const selectedArticles = ref([])
const loading = ref(false)

// 拒绝表单
const rejectForm = ref({
  reason: ''
})

// 获取待审核文章列表
const fetchPendingArticles = async () => {
  loading.value = true
  try {
    const params = {
      pageNum: pageNum.value,
      pageSize: pageSize.value,
      ...searchForm
    }
    
    // 移除空值
    Object.keys(params).forEach(key => {
      if (params[key] === '' || params[key] === null || params[key] === undefined) {
        delete params[key]
      }
    })
    
    const response = await articleApi.getPendingArticles(params)
    articles.value = response.data.record
    total.value = response.data.total
  } catch (error) {
    ElMessage.error(error.message || '获取待审核文章失败')
    console.error('获取待审核文章失败', error)
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pageNum.value = 1
  fetchPendingArticles()
}

// 重置搜索
const resetSearch = () => {
  // 重置表单
  Object.keys(searchForm).forEach(key => {
    searchForm[key] = ''
  })
  pageNum.value = 1
  fetchPendingArticles()
}

// 查看文章详情
const handleView = async (articleId) => {
  loading.value = true
  try {
    // todo 暂时这样写
    const response = await articleApi.getArticleDetailById(articleId)
    currentArticle.value = response.data
    detailVisible.value = true
  } catch (error) {
    ElMessage.error(error.message || '获取文章详情失败')
    console.error('获取文章详情失败:', error)
  } finally {
    loading.value = false
  }
}

// 通过审核
const handleAudit = async (articleId, status) => {
  try {
    await ElMessageBox.confirm('确定要通过这篇文章吗？', '审核确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'success'
    })
    
    loading.value = true
    await articleApi.auditArticle(articleId, status, '')
    ElMessage.success('审核成功')
    detailVisible.value = false
    await fetchPendingArticles()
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
  if (!rejectForm.value.reason.trim()) {
    ElMessage.warning('请输入拒绝原因')
    return
  }
  
  try {
    loading.value = true
    await articleApi.auditArticle(currentArticleId.value, 2, rejectForm.value.reason)
    ElMessage.success('拒绝成功')
    rejectVisible.value = false
    await fetchPendingArticles()
  } catch (error) {
    ElMessage.error('拒绝失败')
    console.error('拒绝失败:', error)
  } finally {
    loading.value = false
  }
}

// 批量通过审核
const handleBatchAudit = async () => {
  if (selectedArticles.value.length === 0) {
    ElMessage.warning('请选择要审核的文章')
    return
  }
  
  try {
    await ElMessageBox.confirm(`确定要通过选中的 ${selectedArticles.value.length} 篇文章吗？`, '批量审核确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'success'
    })
    
    loading.value = true
    for (const article of selectedArticles.value) {
      await articleApi.auditArticle(article.id, 1, '')
    }
    ElMessage.success(`成功通过 ${selectedArticles.value.length} 篇文章`)
    await fetchPendingArticles()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('批量审核失败')
      console.error('批量审核失败:', error)
    }
  } finally {
    loading.value = false
  }
}

// 批量拒绝审核
const handleBatchReject = async () => {
  if (selectedArticles.value.length === 0) {
    ElMessage.warning('请选择要拒绝的文章')
    return
  }
  
  try {
    await ElMessageBox.confirm(`确定要拒绝选中的 ${selectedArticles.value.length} 篇文章吗？`, '批量拒绝确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'danger'
    })
    
    loading.value = true
    for (const article of selectedArticles.value) {
      await articleApi.auditArticle(article.id, 2, '批量拒绝')
    }
    ElMessage.success(`成功拒绝 ${selectedArticles.value.length} 篇文章`)
    await fetchPendingArticles()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('批量拒绝失败')
      console.error('批量拒绝失败:', error)
    }
  } finally {
    loading.value = false
  }
}

// 分页大小变化
const handleSizeChange = (newSize) => {
  pageSize.value = newSize
  pageNum.value = 1
  fetchPendingArticles()
}

// 当前页码变化
const handleCurrentChange = (newPage) => {
  pageNum.value = newPage
  fetchPendingArticles()
}

// 选中文章变化
const handleSelectionChange = (selection) => {
  selectedArticles.value = selection
}

// 组件挂载时获取数据
onMounted(() => {
  fetchPendingArticles()
})
</script>

<style scoped>
.admin-article-audit {
  max-width: 100%;
  box-sizing: border-box;
  overflow-x: auto;
}

.admin-page-title {
  font-size: 24px;
  color: #303133;
  margin-bottom: 20px;
  font-weight: bold;
}

.search-card {
  margin-bottom: 20px;
}

.content-card {
  margin-bottom: 20px;
}

.article-title {
  display: flex;
  align-items: center;
  cursor: pointer;
  color: #303133;
  text-decoration: none;
  transition: color 0.2s ease;
}

.article-title:hover {
  color: var(--el-color-primary);
  text-decoration: underline;
}

.article-title:visited {
  color: #303133;
}

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.article-detail {
  padding: 20px 0;
}

.article-detail h3 {
  margin-bottom: 15px;
  color: var(--text-color);
  font-size: 20px;
  font-weight: 600;
}

.article-meta {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
  color: var(--text-secondary-color);
  font-size: 14px;
}

.article-content {
  line-height: 1.8;
  color: var(--text-color);
  white-space: pre-wrap;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>

