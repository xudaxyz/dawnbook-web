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
              style="width: 120px"
          >
            <el-option label="违规内容" :value="1"/>
            <el-option label="抄袭内容" :value="2"/>
            <el-option label="广告内容" :value="3"/>
            <el-option label="其他原因" :value="4"/>
          </el-select>
        </el-form-item>
        <el-form-item label="举报状态">
          <el-select
              v-model="searchForm.status"
              placeholder="请选择状态"
              clearable
              style="width: 120px"
          >
            <el-option label="待处理" :value="0"/>
            <el-option label="已处理" :value="1"/>
            <el-option label="已忽略" :value="2"/>
          </el-select>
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
        <el-table-column prop="articleTitle" label="文章标题" min-width="200">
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
        <el-table-column prop="reporterName" label="举报人" width="120"/>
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
        <el-table-column prop="status" label="处理状态" width="120" align="center">
          <template #default="scope">
            <el-tag :type="getStatusTagType(scope.row.status)">
              {{ getStatusText(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="300" fixed="right" header-align="center">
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
    <el-dialog v-model="processVisible" title="处理举报" width="50%" :close-on-click-modal="false">
      <el-form :model="processForm" label-position="top">
        <el-form-item label="文章标题" disabled>
          <el-input v-model="processForm.articleTitle" readonly></el-input>
        </el-form-item>
        <el-form-item label="举报类型" disabled>
          <el-select v-model="processForm.reportType" disabled>
            <el-option
                v-for="type in reportTypeOptions"
                :key="type.value"
                :label="type.label"
                :value="type.value"
            ></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="举报内容" disabled>
          <el-input
            v-model="processForm.content"
            type="textarea"
            :rows="4"
            readonly
          ></el-input>
        </el-form-item>
        <el-form-item label="处理结果" required>
          <el-select v-model="processForm.result" placeholder="请选择处理结果">
            <el-option label="已处理" :value="1"></el-option>
            <el-option label="已忽略" :value="2"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="处理备注">
          <el-input
            v-model="processForm.remark"
            type="textarea"
            :rows="4"
            placeholder="请输入处理备注"
            maxlength="200"
            show-word-limit
          ></el-input>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="processVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmProcess">确认处理</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import {ref, reactive, onMounted} from 'vue'
import {ElMessage, ElMessageBox} from 'element-plus'
import {formatDate} from '@/utils/date/index.js'
import {FontAwesomeIcon} from "@fortawesome/vue-fontawesome"
import {
  getReportList,
  handleReport,
  ignoreReport,
  deleteReport,
  batchHandleReports,
  batchIgnoreReports,
  batchDeleteReports
} from '@/api/services/admin/report'

// 举报类型选项
const reportTypeOptions = [
  { value: 1, label: '违规内容' },
  { value: 2, label: '抄袭内容' },
  { value: 3, label: '广告内容' },
  { value: 4, label: '其他原因' }
]

// 搜索表单
const searchForm = reactive({
  articleTitle: '',
  reporterName: '',
  reportType: null,
  status: null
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
  result: 1, // 默认已处理
  remark: ''
})

// 加载举报列表
const loadReports = async () => {
  try {
    const params = {
      pageNum: pagination.currentPage,
      pageSize: pagination.pageSize,
      articleTitle: searchForm.articleTitle,
      reporterName: searchForm.reporterName,
      reportType: searchForm.reportType,
      status: searchForm.status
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
    1: '抄袭内容',
    2: '广告内容',
    3: '其他原因'
  }
  return typeMap[type] || '未知类型'
}

// 获取举报类型标签类型
const getReportTypeTagType = (type) => {
  const typeMap = {
    0: 'danger',
    1: 'warning',
    2: 'info',
    3: 'primary'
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
  // 这里暂时不实现排序功能，因为后端没有提供排序参数
  ElMessage.info('排序功能开发中')
}

// 选中多行
const handleSelectionChange = (rows) => {
  selectedReports.value = rows
}

// 处理举报
const handleProcess = (row) => {
  // 打开处理弹窗
  processForm.id = row.id
  processForm.articleTitle = row.articleTitle
  processForm.reportType = row.reportType
  processForm.content = row.content
  processForm.result = 1
  processForm.remark = ''
  
  processVisible.value = true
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
      handlerId: 1 // 这里需要从登录信息中获取实际的处理人ID
    })
    
    if (response.success) {
      ElMessage.success('批量处理成功')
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
      handlerId: 1 // 这里需要从登录信息中获取实际的处理人ID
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
    
    if (response.success) {
      ElMessage.success('批量删除成功')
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
    const response = await ignoreReport(row.id, 1) // 这里需要从登录信息中获取实际的处理人ID
    if (response.success) {
      ElMessage.success('忽略成功')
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
    if (response.success) {
      ElMessage.success('删除成功')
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
    handlerId: 1, // 这里需要从登录信息中获取实际的处理人ID
    remark: processForm.remark
  })
  
  if (response.success) {
    ElMessage.success('处理成功')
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

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}
</style>