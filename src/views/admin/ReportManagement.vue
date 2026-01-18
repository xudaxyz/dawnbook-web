<template>
  <div class="admin-report-management">
    <h1 class="admin-page-title">举报管理</h1>

    <!-- 搜索和筛选栏 -->
    <el-card shadow="hover" class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="文章标题">
          <el-input
              v-model="searchForm.articleTitle"
              placeholder="请输入文章标题"
              clearable
              style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="举报人">
          <el-input
              v-model="searchForm.reporterName"
              placeholder="请输入举报人名称"
              clearable
              style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="举报类型">
          <el-select
              v-model="searchForm.reportType"
              placeholder="请选择类型"
              clearable
              style="width: 150px"
          >
            <el-option label="违规内容" :value="0"/>
            <el-option label="广告垃圾" :value="1"/>
            <el-option label="政治敏感" :value="2"/>
            <el-option label="抄袭侵权" :value="3"/>
            <el-option label="诈骗信息" :value="4"/>
            <el-option label="其他" :value="5"/>
          </el-select>
        </el-form-item>
        <el-form-item label="举报状态">
          <el-select
              v-model="searchForm.status"
              placeholder="请选择状态"
              clearable
              style="width: 150px"
          >
            <el-option label="待处理" :value="0"/>
            <el-option label="已处理" :value="1"/>
            <el-option label="已忽略" :value="2"/>
          </el-select>
        </el-form-item>
        <el-form-item label="举报时间">
          <el-date-picker
              v-model="searchForm.timeRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              clearable
              style="width: 240px"
              value-format="YYYY-MM-DD"
          >
          </el-date-picker>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 批量操作工具栏 -->
    <el-card shadow="hover" class="batch-action-card" v-if="selectedReports.length > 0">
      <div class="batch-actions">
        <span>已选择 {{ selectedReports.length }} 个举报</span>
        <el-button
            type="primary"
            size="small"
            @click="handleBatchProcess"
            style="margin-left: 10px"
        >
          批量处理
        </el-button>
        <el-button
            type="warning"
            size="small"
            @click="handleBatchIgnore"
            style="margin-left: 10px"
        >
          批量忽略
        </el-button>
        <el-button
            type="danger"
            size="small"
            @click="handleBatchDelete"
            style="margin-left: 10px"
        >
          批量删除
        </el-button>
      </div>
    </el-card>

    <!-- 举报列表 -->
    <el-card shadow="hover" class="content-card">
      <el-table
          :data="reports"
          stripe
          style="width: 100%"
          @selection-change="handleSelectionChange"
          @sort-change="handleSortChange"
      >
        <el-table-column type="selection" width="45"/>
        <el-table-column type="index" label="序号" width="55"/>
        <el-table-column prop="articleTitle" label="文章标题" min-width="200" max-width="300">
          <template #default="scope">
            <router-link
                :to="`/article/${scope.row.articleId}`"
                tag="div"
                class="article-title"
            >
              {{ scope.row.articleTitle }}
            </router-link>
          </template>
        </el-table-column>
        <el-table-column prop="reporterName" label="举报人" width="150"/>
        <el-table-column prop="reportReason" label="举报类型" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getReportTypeTagType(scope.row.reportReason)">
              {{ getReportTypeText(scope.row.reportReason) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="reportTime" label="举报时间" width="150" sortable>
          <template #default="scope">
            {{ formatDate(scope.row.reportTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="reportDescription" label="举报描述" min-width="250" max-width="350">
          <template #default="scope">
            <div class="report-description-cell">
              {{ scope.row.reportDescription || '无描述' }}
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="handleResult" label="处理结果" width="100">
          <template #default="scope">
            <div class="handle-result-cell">
              {{ scope.row.handleResult || '未处理' }}
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="处理状态" width="100" align="center">
          <template #default="scope">
            <el-tag :type="getStatusTagType(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="handleTime" label="处理时间" width="150">
          <template #default="scope">
            {{ scope.row.handleTime ? formatDate(scope.row.handleTime) : '未处理' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250" fixed="right" header-align="center">
          <template #default="scope">
            <el-button
                type="primary"
                size="default"
                @click="handleProcess(scope.row)"
                style="margin-right: 8px"
            >
              处理
            </el-button>
            <el-button
                type="warning"
                size="default"
                @click="handleIgnore(scope.row)"
                style="margin-right: 8px"
            >
              忽略
            </el-button>
            <el-button
                type="danger"
                size="default"
                @click="handleDelete(scope.row)"
            >
              删除
            </el-button>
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
    
    <!-- 处理举报弹窗 -->
  <el-dialog 
    v-model="processVisible" 
    title="处理举报" 
    width="60%" 
    :close-on-click-modal="false"
    class="process-report-dialog"
  >
    <el-form :model="processForm" label-position="top" size="large">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="文章标题" disabled>
            <el-input 
              v-model="processForm.articleTitle" 
              readonly 
              class="form-item-input"
            ></el-input>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="举报类型" disabled>
            <el-select 
              v-model="processForm.reportType" 
              disabled 
              class="form-item-select"
            >
              <el-option
                  v-for="type in reportTypeOptions"
                  :key="type.value"
                  :label="type.label"
                  :value="type.value"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="举报内容" disabled>
        <el-input
          v-model="processForm.content"
          type="textarea"
          :rows="6"
          readonly
          class="form-item-textarea"
        ></el-input>
      </el-form-item>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="处理结果" required>
            <el-select 
              v-model="processForm.result" 
              placeholder="请选择处理结果"
              class="form-item-select"
            >
              <el-option label="待处理" :value="0"></el-option>
              <el-option label="已处理" :value="1"></el-option>
              <el-option label="已忽略" :value="2"></el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item label="处理备注">
        <el-input
          v-model="processForm.remark"
          type="textarea"
          :rows="5"
          placeholder="请输入处理备注, 例如: 删除违规内容/警告作者/封禁账号等"
          maxlength="200"
          show-word-limit
          class="form-item-textarea"
        ></el-input>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button 
          @click="processVisible = false" 
          size="large"
          class="cancel-btn"
        >取消</el-button>
        <el-button 
          type="warning" 
          @click="handleIgnoreInDialog" 
          size="large"
          class="ignore-btn"
        >忽略</el-button>
        <el-button 
          type="primary" 
          @click="confirmProcess"
          size="large"
          class="confirm-btn"
        >确认处理</el-button>
      </div>
    </template>
  </el-dialog>
  </div>
</template>

<script setup>
import {ref, reactive, onMounted} from 'vue'
import {ElMessage, ElMessageBox} from 'element-plus'
import {formatDate} from '@/utils/date/index.js'
import {
  getReportList,
  handleReport,
  ignoreReport,
  deleteReport,
  batchHandleReports,
  batchIgnoreReports,
  batchDeleteReports
} from '@/api/services/admin/report'
import { useAuthStore } from '@/stores/auth.js'

// 初始化authStore, 用于获取当前登录管理员信息
const authStore = useAuthStore()

// 获取当前登录管理员ID的辅助函数
const getCurrentAdminId = () => {
  // 从authStore获取当前管理员信息, 如果没有则返回默认值1
  return authStore.adminUserInfo?.id || 1
}

// 举报类型选项
const reportTypeOptions = [
  { value: 0, label: '违规内容' },
  { value: 1, label: '广告垃圾' },
  { value: 2, label: '政治敏感' },
  { value: 3, label: '抄袭侵权' },
  { value: 4, label: '诈骗信息' },
  { value: 5, label: '其他' }
]

// 搜索表单
const searchForm = reactive({
  articleTitle: '',
  reporterName: '',
  reportType: null,
  status: null,
  timeRange: null
})

// 分页信息
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 举报列表
const reports = ref([])

// 选中的举报
const selectedReports = ref([])

// 处理举报弹窗
const processVisible = ref(false)

// 处理举报表单
const processForm = reactive({
  id: '',
  articleTitle: '',
  reportType: '',
  content: '',
  result: 0, // 默认待处理
  remark: ''
})

// 加载举报列表
const loadReports = async () => {
  try {
    // 构建查询参数
    const params = {
      pageNum: pagination.currentPage,
      pageSize: pagination.pageSize,
      articleTitle: searchForm.articleTitle,
      reporterName: searchForm.reporterName,
      reportType: searchForm.reportType,
      status: searchForm.status
    }
    
    // 处理时间范围
    if (searchForm.timeRange && searchForm.timeRange.length === 2) {
      params.startTime = searchForm.timeRange[0]
      params.endTime = searchForm.timeRange[1]
    }
    
    const response = await getReportList(params)
    console.log(response)
    if (response.code === 200) {
      reports.value = response.data.record || []
      pagination.total = response.data.total || 0
    } else {
      ElMessage.error(response.message || '获取举报列表失败')
      reports.value = []
      pagination.total = 0
    }
  } catch (error) {
    console.error('获取举报列表失败', error)
    ElMessage.error('获取举报列表失败')
    reports.value = []
    pagination.total = 0
  }
}

// 获取举报类型文本
const getReportTypeText = (type) => {
  const typeMap = {
    0: '违规内容',
    1: '广告垃圾',
    2: '政治敏感',
    3: '抄袭侵权',
    4: '诈骗信息',
    5: '其他'
  }
  return typeMap[type] || '未知类型'
}

// 获取举报类型标签类型
const getReportTypeTagType = (type) => {
  const typeMap = {
    0: 'danger',
    1: 'warning',
    2: 'info',
    3: 'warning',
    4: 'danger',
    5: 'primary'
  }
  return typeMap[type] || 'default'
}

// 获取状态文本
const getStatusText = (status) => {
  const statusMap = {
    0: '待处理',
    1: '已处理',
    2: '已忽略'
  }
  return statusMap[status] || '未知状态'
}

// 获取状态标签类型
const getStatusTagType = (status) => {
  const typeMap = {
    0: 'warning',
    1: 'success',
    2: 'info'
  }
  return typeMap[status] || 'default'
}

// 搜索
const handleSearch = () => {
  pagination.currentPage = 1
  loadReports()
}

// 重置搜索
const resetSearch = () => {
  // 重置表单
  searchForm.articleTitle = ''
  searchForm.reporterName = ''
  searchForm.reportType = null
  searchForm.status = null
  searchForm.timeRange = null
  
  pagination.currentPage = 1
  loadReports()
}

// 切换每页条数
const handleSizeChange = (pageSize) => {
  pagination.pageSize = pageSize
  pagination.currentPage = 1
  loadReports()
}

// 切换当前页
const handleCurrentChange = (currentPage) => {
  pagination.currentPage = currentPage
  loadReports()
}

// 排序改变
const handleSortChange = (sort) => {
  // 这里暂时不实现排序功能, 因为后端没有提供排序参数
  ElMessage.info('排序功能开发中')
}

// 选中多行
const handleSelectionChange = (rows) => {
  selectedReports.value = rows
}

// 处理举报
   const handleProcess = (row) => {
     // 打开处理弹窗, 修复数据字段匹配问题
     processForm.id = row.id
     processForm.articleTitle = row.articleTitle
     processForm.reportType = row.reportReason // 使用reportReason替代reportType
     processForm.content = row.reportDescription || '无举报描述' // 使用reportDescription替代content
     processForm.result = row.status || 0 // 如果已经处理过, 使用原有状态, 否则默认待处理
     processForm.remark = ''

     processVisible.value = true
   }

   // 在处理弹窗中直接忽略举报
   const handleIgnoreInDialog = async () => {
     try {
       const response = await ignoreReport(processForm.id, getCurrentAdminId()) // 使用当前登录管理员ID
       if (response.code === 200) {
         ElMessage.success(response.message || '忽略成功')
         processVisible.value = false
         await loadReports()
       } else {
         ElMessage.error(response.message || '忽略失败')
       }
     } catch (error) {
       ElMessage.error('忽略举报失败, 请稍后重试')
     }
   }

// 批量处理
const handleBatchProcess = async () => {
  try {
    await ElMessageBox.confirm('确定要批量处理这些举报吗？', '批量处理确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const ids = selectedReports.value.map(item => item.id)
    const response = await batchHandleReports({
      ids,
      status: 1,
      handleResult: '已处理',
      handlerId: getCurrentAdminId() // 使用当前登录管理员ID
    })
    
    if (response.code === 200) {
      ElMessage.success(response.message || '批量处理成功')
      selectedReports.value = []
      await loadReports()
    } else {
      ElMessage.error(response.message || '批量处理失败')
    }
  } catch (error) {
    if (error === 'cancel') return
    ElMessage.error('批量处理失败')
  }
}

// 批量忽略
const handleBatchIgnore = async () => {
  try {
    await ElMessageBox.confirm('确定要批量忽略这些举报吗？', '批量忽略确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const ids = selectedReports.value.map(item => item.id)
    const response = await batchIgnoreReports({
      ids,
      handlerId: getCurrentAdminId() // 使用当前登录管理员ID
    })
    
    if (response.success) {
      ElMessage.success('批量忽略成功')
      selectedReports.value = []
      await loadReports()
    } else {
      ElMessage.error(response.message || '批量忽略失败')
    }
  } catch (error) {
    if (error === 'cancel') return
    ElMessage.error('批量忽略失败')
  }
}

// 批量删除
const handleBatchDelete = async () => {
  try {
    await ElMessageBox.confirm('确定要批量删除这些举报吗？删除后不可恢复!', '批量删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'danger'
    })
    
    const ids = selectedReports.value.map(item => item.id)
    const response = await batchDeleteReports({
      ids
    })
    
    if (response.code === 200) {
      ElMessage.success(response.message || '批量删除成功')
      selectedReports.value = []
      await loadReports()
    } else {
      ElMessage.error(response.message || '批量删除失败')
    }
  } catch (error) {
    if (error === 'cancel') return
    ElMessage.error('批量删除失败')
  }
}

// 忽略举报
const handleIgnore = (row) => {
  ElMessageBox.confirm('确定要忽略这个举报吗？', '忽略举报确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    const response = await ignoreReport(row.id, getCurrentAdminId()) // 使用当前登录管理员ID
    if (response.code === 200) {
      ElMessage.success(response.message || '忽略成功')
      await loadReports()
    } else {
      ElMessage.error(response.message || '忽略失败')
    }
  })
}

// 删除举报
const handleDelete = (row) => {
  ElMessageBox.confirm('此操作将永久删除该举报记录, 是否继续?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    const response = await deleteReport(row.id)
    if (response.code === 200) {
      ElMessage.success(response.message || '删除成功')
      await loadReports()
    } else {
      ElMessage.error(response.message || '删除失败')
    }
  })
}

// 确认处理
const confirmProcess = async () => {
  if (!processForm.result) {
    ElMessage.warning('请选择处理结果')
    return
  }

  const response = await handleReport({
    id: processForm.id,
    status: processForm.result,
    handleResult: processForm.result === 1 ? '已处理' : '已忽略',
    handlerId: getCurrentAdminId(), // 使用当前登录管理员ID
    remark: processForm.remark
  })
  
  if (response.code === 200) {
    ElMessage.success(response.message || '处理成功')
    processVisible.value = false
    await loadReports()
  } else {
    ElMessage.error(response.message || '处理失败')
  }
}

// 组件挂载时加载数据
onMounted(() => {
  loadReports()
})
</script>

<style scoped>
.admin-report-management {
  width: 100%;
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

.batch-action-card {
  margin-bottom: 20px;
}

.batch-actions {
  display: flex;
  align-items: center;
}

.content-card {
  margin-bottom: 20px;
}

.article-title {
  color: #409eff;
  cursor: pointer;
}

.article-title:hover {
  text-decoration: underline;
}

/* 表格内容单元格样式 */
.report-description-cell,
.handle-result-cell {
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  line-height: 1.5;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

/* 处理举报弹窗样式优化 */
.process-report-dialog {
  /* 弹窗整体样式 */
}

.process-report-dialog .el-dialog__body {
  padding: 20px;
}

.process-report-dialog .el-form {
  margin: 0;
}

.process-report-dialog .el-form-item {
  margin-bottom: 20px;
}

.process-report-dialog .el-form-item__label {
  font-weight: 600;
  font-size: 14px;
  color: #303133;
  margin-bottom: 10px;
}

.process-report-dialog .form-item-input,
.process-report-dialog .form-item-select {
  width: 100%;
}

.process-report-dialog .form-item-textarea {
  width: 100%;
  resize: vertical;
}

.process-report-dialog .el-textarea__inner {
  font-size: 14px;
  line-height: 1.6;
}

.process-report-dialog .el-dialog__footer {
  border-top: 1px solid #ebeef5;
  padding: 15px 20px;
}

.process-report-dialog .dialog-footer {
  text-align: right;
}

.process-report-dialog .cancel-btn {
  margin-right: 10px;
}

.process-report-dialog .confirm-btn {
  font-weight: 600;
}
</style>