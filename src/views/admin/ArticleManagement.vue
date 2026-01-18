<template>
  <div class="admin-article-management">
    <h1 class="admin-page-title">文章管理</h1>
    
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
        <el-form-item label="作者">
          <el-input
              v-model="searchForm.nickname"
              placeholder="请输入作者"
              clearable
              style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select
              v-model="searchForm.statusList"
              placeholder="请选择状态"
              clearable
              style="width: 120px"
          >
            <el-option label="待审核" :value="1"/>
            <el-option label="已发布" :value="2"/>
            <el-option label="已下架" :value="3"/>
          </el-select>
        </el-form-item>
        <el-form-item label="是否置顶">
          <el-select
              v-model="searchForm.top"
              placeholder="请选择"
              clearable
              style="width: 120px"
          >
            <el-option label="置顶" :value="1"/>
            <el-option label="未置顶" :value="0"/>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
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
      >
        <el-table-column type="selection" width="50"/>
        <el-table-column type="index" label="序号" width="70"/>
        <el-table-column prop="title" label="标题" min-width="250">
          <template #default="scope">
            <router-link
                :to="`/article/${scope.row.id}`"
                tag="div"
                class="article-title"
            >
              {{ scope.row.title }}
            </router-link>
          </template>
        </el-table-column>
        <el-table-column prop="nickname" label="作者" width="120">
          <template #default="scope">
            {{ scope.row.nickname }}
          </template>
        </el-table-column>
        <el-table-column prop="categoryName" label="分类" width="80"/>
        <el-table-column prop="publishTime" label="发布时间" width="150">
          <template #default="scope">
            {{ formatDate(scope.row.publishTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="likeCount" label="点赞" width="80"/>
        <el-table-column prop="collectCount" label="收藏" width="80"/>
        <el-table-column prop="shareCount" label="分享" width="80"/>
        <el-table-column prop="viewCount" label="浏览" width="80"/>
        <el-table-column prop="commentCount" label="评论" width="80"/>
        <el-table-column prop="top" label="是否置顶" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.top ? 'success' : 'warning'">
              {{ scope.row.top ? '已置顶' : '未置顶' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="getTagType(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="300" fixed="right" header-align="center">
          <template #default="scope">
            <el-button
                type="primary"
                size="default"
                @click="handleEdit(scope.row)"
                style="margin-right: 8px"
            >
              审批
            </el-button>
            <el-button
                type="danger"
                size="default"
                @click="handleDelete(scope.row)"
                style="margin-right: 8px"
            >
              删除
            </el-button>
            <el-dropdown size="default" @command="(command) => handleMoreActions(command, scope.row)">
              <el-button size="default">
                更多操作
                <font-awesome-icon class="el-icon--right" :icon="['fas', 'chevron-down']"/>
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item
                      command="toggleTop"
                      :disabled="scope.row.top === 1"
                  >
                    置顶
                  </el-dropdown-item>
                  <el-dropdown-item
                      command="cancelTop"
                      :disabled="scope.row.top === 0"
                  >
                    取消置顶
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
            v-model:current-page="pagination.currentPage"
            v-model:page-size="pagination.pageSize"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            :total="pagination.total"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
    
    <!-- 文章详情弹窗组件 -->
    <ArticleDetailDialog
      v-model:visible="detailVisible"
      :article-id="currentArticleId"
      @audit-success="handleAuditSuccess"
    />
    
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
  </div>
</template>

<script setup>
import {ref, reactive} from 'vue'
import {ElMessage, ElMessageBox} from 'element-plus'
import {adminArticleApi as articleApi} from '@/api/services/admin/admin-article.js'
import ArticleDetailDialog from '@/components/admin/ArticleDetailDialog.vue'

import {formatDate} from '@/utils/date/index.js'

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    1: '待审核',
    2: '已发布',
    3: '已下架'
  }
  return statusMap[status] || '未知状态'
}

// 获取状态标签类型
const getTagType = (status) => {
  const typeMap = {
    1: 'warning',
    2: 'success',
    3: 'info'
  }
  return typeMap[status] || 'default'
}

// 搜索表单
const searchForm = reactive({
  title: '',
  nickname: '',
  statusList: [],
  top: ''
})

// 文章列表
const articles = ref([])

// 分页信息
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 选中的文章
const selectedArticles = ref([])

// 加载状态
const loading = ref(false)

// 文章详情弹窗
const detailVisible = ref(false)

// 拒绝原因弹窗
const rejectVisible = ref(false)

// 当前文章
const currentArticle = ref(null)

// 当前文章ID (用于拒绝操作)
const currentArticleId = ref(null)

// 拒绝表单
const rejectForm = ref({
  reason: ''
})

// 获取文章列表
const getArticles = async () => {
  try {
    const params = {
      pageNum: pagination.currentPage,
      pageSize: pagination.pageSize,
      title: searchForm.title,
      nickname: searchForm.nickname,
      top: searchForm.top
    }

    // 处理状态参数, 确保传递正确的数组格式
    if (searchForm.statusList) {
      params.statusList = Array.isArray(searchForm.statusList) ? searchForm.statusList : [searchForm.statusList]
    }

    // 移除空值
    Object.keys(params).forEach(key => {
      if (params[key] === '' || params[key] === null || params[key] === undefined) {
        delete params[key]
      }
    })

    const response = await articleApi.getArticleListByAdmin(params)
    articles.value = response.data.record || []
    pagination.total = response.data.total || 0
  } catch (error) {
    ElMessage.error('获取文章列表失败: ' + (error.response?.data?.message || error.message))
  }
}

// 搜索
const handleSearch = () => {
  pagination.currentPage = 1
  getArticles()
}

// 重置搜索
const resetSearch = () => {
  // 重置表单
  Object.keys(searchForm).forEach(key => {
    searchForm[key] = ''
  })
  pagination.currentPage = 1
  getArticles()
}

// 分页大小改变
const handleSizeChange = (size) => {
  pagination.pageSize = size
  getArticles()
}

// 页码改变
const handleCurrentChange = (current) => {
  pagination.currentPage = current
  getArticles()
}

// 选中文章变化
const handleSelectionChange = (selection) => {
  selectedArticles.value = selection
}

// 编辑文章
const handleEdit = async (row) => {
  // 打开文章详情弹窗
  currentArticleId.value = row.id
  detailVisible.value = true
}

// 审核成功回调
const handleAuditSuccess = async () => {
  // 审核成功后刷新文章列表
  await getArticles()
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
    detailVisible.value = false
    await getArticles()
  } catch (error) {
    ElMessage.error('拒绝失败')
    console.error('拒绝失败:', error)
  } finally {
    loading.value = false
  }
}

// 切换置顶状态
const handleToggleTop = async (row, command) => {
  try {
    // 检查当前状态, 避免重复操作
    if (command === 'toggleTop' && row.top) {
      ElMessage.info('文章已经置顶, 无需重复操作')
      return
    }
    if (command === 'cancelTop' && !row.top) {
      ElMessage.info('文章已经取消置顶, 无需重复操作')
      return
    }
    
    await articleApi.setArticleTop(row.id, !row.top)
    ElMessage.success(row.top ? '取消置顶成功' : '置顶成功')
    await getArticles()
  } catch (error) {
    ElMessage.error('操作失败: ' + (error.response?.data?.message || error.message))
  }
}

// 删除文章
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除这篇文章吗? 删除后不可恢复?', '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    await articleApi.deleteArticle(row.id)
    ElMessage.success('删除成功')
    await getArticles()
  } catch (error) {
    if (error === 'cancel') return
    ElMessage.error('删除失败: ' + (error.response?.data?.message || error.message))
  }
}

// 处理更多操作
const handleMoreActions = async (command, row) => {
  switch (command) {
    case 'toggleTop':
      await handleToggleTop(row, command)
      break
    case 'cancelTop':
      await handleToggleTop(row, command)
      break
    default:
      break
  }
}

getArticles()
</script>

<style scoped>
.admin-article-management {
  max-width: 100%;
  box-sizing: border-box;
  overflow-x: auto;
}

.admin-page-title {
  font-size: 24px;
  color: #303133;
  margin-bottom: 20px;
  padding-left: 20px;
  font-weight: bold;
}

.search-card {
  margin-bottom: 20px;
}

.content-card {
  margin-bottom: 20px;
}

.article-title {
  display: block;
  align-items: center;
  cursor: pointer;
  color: #303133;
  text-decoration: none;
  transition: color 0.2s ease;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  width: 100%;
  max-width: 100%;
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
</style>
