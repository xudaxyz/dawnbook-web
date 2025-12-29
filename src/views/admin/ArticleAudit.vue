<template>
  <div class="article-audit-page">
    <h2 class="page-title">文章审核</h2>
    
    <!-- 文章列表 -->
    <div class="article-list-container">
      <el-table :data="articles" border style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" align="center"></el-table-column>
        <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip></el-table-column>
        <el-table-column label="作者" width="120" align="center">
          <template #default="scope">
            {{ scope.row.userId || '未知' }}
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="160" align="center">
          <template #default="scope">
            {{ formatDate(scope.row.createTime).toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" align="center">
          <template #default="scope">
            <el-button type="primary" size="small" @click="handleView(scope.row.id)">
              <font-awesome-icon :icon="['fas', 'eye']"></font-awesome-icon> 查看
            </el-button>
            <el-button type="success" size="small" @click="handleAudit(scope.row.id, 1)">
              <font-awesome-icon :icon="['fas', 'check']"></font-awesome-icon> 通过
            </el-button>
            <el-button type="danger" size="small" @click="handleReject(scope.row.id)">
              <font-awesome-icon :icon="['fas', 'times']"></font-awesome-icon> 拒绝
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    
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
      ></el-pagination>
    </div>
    
    <!-- 文章详情弹窗 -->
    <el-dialog v-model="detailVisible" title="文章详情" width="70%" :close-on-click-modal="false">
      <div v-if="currentArticle" class="article-detail">
        <h3>{{ currentArticle.title }}</h3>
        <div class="article-meta">
          <span>作�? {{ currentArticle.userId || '未知' }}</span>
          <span>创建时间: {{ new Date(currentArticle.createTime).toLocaleString() }}</span>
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
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { articleApi } from '@/api/index.js'
import {formatDate} from "@/utils/date/index.js";

// 响应式数据
const articles = ref([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)
const detailVisible = ref(false)
const rejectVisible = ref(false)
const currentArticle = ref(null)
const currentArticleId = ref(null)

// 拒绝表单
const rejectForm = ref({
  reason: ''
})

// 获取待审核文章列表
const fetchPendingArticles = async () => {
  try {
    const response = await articleApi.getPendingArticles(pageNum.value, pageSize.value)
    articles.value = response.data.record
    total.value = response.data.total
  } catch (error) {
    ElMessage.error('获取待审核文章失败')
    console.error('获取待审核文章失败', error)
  }
}

// 查看文章详情
const handleView = async (articleId) => {
  try {
    const response = await articleApi.getArticleById(articleId)
    currentArticle.value = response.data
    detailVisible.value = true
  } catch (error) {
    ElMessage.error('获取文章详情失败')
    console.error('获取文章详情失败:', error)
  }
}

// 通过审核
const handleAudit = async (articleId, status) => {
  try {
    await articleApi.auditArticle(articleId, status, '')
    ElMessage.success('审核成功')
    detailVisible.value = false
    await fetchPendingArticles()
  } catch (error) {
    ElMessage.error('审核失败')
    console.error('审核失败:', error)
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
    await articleApi.auditArticle(currentArticleId.value, 2, rejectForm.value.reason)
    ElMessage.success('拒绝成功')
    rejectVisible.value = false
    await fetchPendingArticles()
  } catch (error) {
    ElMessage.error('拒绝失败')
    console.error('拒绝失败:', error)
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

// 组件挂载时获取数据
onMounted(() => {
  fetchPendingArticles()
})
</script>

<style scoped>
.article-audit-page {
  padding: 20px;
  background-color: var(--card-background);
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.page-title {
  margin-bottom: 20px;
  color: var(--text-color);
  font-weight: 600;
}

.article-list-container {
  margin-bottom: 20px;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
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

