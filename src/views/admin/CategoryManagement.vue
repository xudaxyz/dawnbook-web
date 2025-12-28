<template>
  <div class="admin-category-management">
    <h1 class="admin-page-title">分类管理</h1>

    <!-- 操作�?-->
    <el-card shadow="hover" class="search-card">
      <div class="card-header">
        <el-button type="primary" @click="handleAdd">
          <FontAwesomeIcon name="fa-solid fa-plus"/>
          新增分类
        </el-button>
      </div>
    </el-card>

    <!-- 分类列表 -->
    <el-card shadow="hover" class="content-card">
      <el-table :data="categories" stripe style="width: 100%">
        <el-table-column type="index" label="序号" width="80"/>
        <el-table-column prop="name" label="分类名称" min-width="150"/>
        <el-table-column prop="description" label="描述" min-width="200"/>
        <el-table-column prop="articleCount" label="文章数量" width="100"/>
        <el-table-column prop="createTime" label="创建时间" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button type="primary" size="default" @click="handleEdit(scope.row)">
              <FontAwesomeIcon name="fa-solid fa-pen-to-square"/>
              编辑
            </el-button>
            <el-button type="danger" size="default" @click="handleDelete(scope.row.id)">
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

    <!-- 新增/编辑对话框-->
    <el-dialog
        v-model="dialogVisible"
        :title="dialogTitle"
        width="500px"
    >
      <el-form :model="formData" :rules="formRules" ref="formRef" label-width="80px">
        <el-form-item label="分类名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入分类名称"/>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input
              v-model="formData.description"
              type="textarea"
              :rows="3"
              placeholder="请输入分类描述"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import {ref, onMounted} from 'vue'
import {ElMessage, ElMessageBox} from 'element-plus'
import {categoryApi} from '@/api/services/admin/admin-category.js'
import {formatDate} from '@/utils/dateUtils.js'
import FontAwesomeIcon from '../../components/FontAwesomeIcon.vue'

// 分类列表数据
const categories = ref([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)

// 对话框状态
const dialogVisible = ref(false)
const formRef = ref(null)
const dialogTitle = ref('新增分类')
const formData = ref({
  id: null,
  name: '',
  description: ''
})

// 表单验证规则
const formRules = ref({
  name: [
    {required: true, message: '请输入分类名称', trigger: 'blur'},
    {min: 2, max: 20, message: '分类名称长度为2到10个字', trigger: 'blur'}
  ],
  description: [
    {max: 200, message: '分类描述不能超过 200 个字', trigger: 'blur'}
  ]
})

// 加载分类列表
const loadCategories = async () => {
  try {
    // 从后端获取分类列表(后台)
    const response = await categoryApi.getAdminCategories(currentPage.value, pageSize.value)
    categories.value = response.data.record || []
    total.value = response.data.total || 0
  } catch (error) {

    ElMessage.error('加载分类列表失败，请稍后重试')
  }
}

// 新增分类
const handleAdd = () => {
  dialogTitle.value = '新增分类'
  formData.value = {
    id: null,
    name: '',
    description: ''
  }
  dialogVisible.value = true
}

// 编辑分类
const handleEdit = (row) => {
  dialogTitle.value = '编辑分类'
  formData.value = {...row}
  dialogVisible.value = true
}

// 删除分类
const handleDelete = (id) => {
  ElMessageBox.confirm('确定要删除该分类吗？', '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      // 调用后端API删除分类
      const response = await categoryApi.deleteCategory(id)
      if (response.code === 200) {
        // 从列表中移除
        categories.value = categories.value.filter(category => category.id !== id)
        total.value = categories.value.length
        ElMessage.success('删除成功')
      } else {
        ElMessage.error(response.message || '删除失败')
      }
    } catch (error) {

      ElMessage.error('删除分类失败，请稍后重试')
    }
  }).catch(() => {
    // 取消删除
  })
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (formData.value.id) {
          // 编辑分类
          const response = await categoryApi.updateCategory(formData.value.id, formData.value)
          if (response.code === 200) {
            // 更新列表中的数据
            const index = categories.value.findIndex(category => category.id === formData.value.id)
            if (index > -1) {
              categories.value[index] = {...formData.value}
            }
            ElMessage.success('编辑成功')
          } else {
            ElMessage.error(response.message || '编辑失败')
          }
        } else {
          // 新增分类
          const response = await categoryApi.createCategory(formData.value)
          if (response.code === 200) {
            // 添加到列表中
            categories.value.unshift(response.data)
            total.value = categories.value.length
            ElMessage.success('新增成功')
          } else {
            ElMessage.error(response.message || '新增失败')
          }
        }
        dialogVisible.value = false
      } catch (error) {

        ElMessage.error('保存分类失败，请稍后重试')
      }
    }
  })
}

// 分页事件处理
const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  loadCategories()
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  loadCategories()
}

// 页面加载时初始化数据
onMounted(() => {
  loadCategories()
})
</script>

<style scoped>
.admin-category-management {
  max-width: 100%;
  padding: 0 20px;
}

@media (max-width: 768px) {
  .admin-category-management {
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

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}
</style>

