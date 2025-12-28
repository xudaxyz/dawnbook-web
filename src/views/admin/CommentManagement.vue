<template>
  <div class="admin-comment-management">
    <h1 class="admin-page-title">评论管理</h1>

    <!-- 搜索框-->
    <el-card shadow="hover" class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="文章标题">
          <el-input
              v-model="searchForm.articleTitle"
              placeholder="请输入文章标题"
              clearable
              style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="评论作者">
          <el-input
              v-model="searchForm.username"
              placeholder="请输入评论者用户名"
              clearable
              style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select
              v-model="searchForm.status"
              placeholder="请选择状态"
              clearable
              style="width: 120px"
          >
            <el-option label="全部" value=""/>
            <el-option label="已审核" :value="1"/>
            <el-option label="待审核" :value="0"/>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 评论列表 -->
    <el-card shadow="hover" class="content-card">
      <el-table :data="comments" stripe style="width: 100%">
        <el-table-column type="index" label="序号" width="80"/>
        <el-table-column label="文章" min-width="150">
          <template #default="scope">
            <el-link :href="`/article/${scope.row.articleId}`" target="_blank">{{ scope.row.articleTitle }}</el-link>
          </template>
        </el-table-column>
        <el-table-column label="评论内容" min-width="200">
          <template #default="scope">
            <div class="comment-content">{{ scope.row.content }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="username" label="评论作者" width="120"/>
        <el-table-column prop="createTime" label="评论时间" width="180"/>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'warning'">
              {{ scope.row.status === 1 ? '已审核' : '待审核' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button type="primary" size="small" @click="handleApprove(scope.row)" v-if="scope.row.status === 0">
              <FontAwesomeIcon name="fa-solid fa-check"/>
              审核通过
            </el-button>
            <el-button type="danger" size="small" @click="handleDelete(scope.row.id)">
              <FontAwesomeIcon name="fa-solid fa-trash-can"/>
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next, jumper"
            :total="total"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import {ref, onMounted} from 'vue'
import {ElMessage, ElMessageBox} from 'element-plus'
import FontAwesomeIcon from '../../components/FontAwesomeIcon.vue'

// 评论列表数据
const comments = ref([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)

// 搜索表单
const searchForm = ref({
  articleTitle: '',
  username: '',
  status: ''
})

// 加载评论列表
const loadComments = async () => {
  try {
    comments.value = []
    total.value = comments.value.length
  } catch (error) {

    ElMessage.error('加载评论列表失败, 请稍后重试')
  }
}

// 搜索评论
const handleSearch = () => {
  currentPage.value = 1
  loadComments()
}

// 重置搜索
const resetSearch = () => {
  searchForm.value = {
    articleTitle: '',
    username: '',
    status: ''
  }
  currentPage.value = 1
  loadComments()
}

// 审核评论
const handleApprove = (comment) => {
  ElMessageBox.confirm('确定要审核通过该评论吗?', '审核确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'success'
  }).then(async () => {
    try {
      // 模拟审核, 实际项目中应该调用后端API
      comment.status = 1
      ElMessage.success('审核通过')
    } catch (error) {

      ElMessage.error('审核评论失败，请稍后重试')
    }
  }).catch(() => {
    // 取消审核
  })
}

// 删除评论
const handleDelete = (id) => {
  ElMessageBox.confirm('确定要删除该评论吗？', '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      // 模拟删除，实际项目中应该调用后端API
      comments.value = comments.value.filter(comment => comment.id !== id)
      total.value = comments.value.length
      ElMessage.success('删除成功')
    } catch (error) {

      ElMessage.error('删除评论失败，请稍后重试')
    }
  }).catch(() => {
    // 取消删除
  })
}

// 分页事件处理
const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  loadComments()
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  loadComments()
}

// 页面加载时初始化数据
onMounted(() => {
  loadComments()
})
</script>

<style scoped>
.admin-comment-management {
  width: 100%;
  padding: 0 20px;
}

/* 确保内容在小屏幕上也有合适的内边�?*/
@media (max-width: 768px) {
  .admin-comment-management {
    padding: 0 10px;
  }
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

.comment-content {
  max-width: 300px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}
</style>

