<template>
  <div class="admin-tag-management">
    <h1 class="admin-page-title">标签管理</h1>

    <!-- 操作区域-->
    <el-card shadow="hover" class="search-card">
      <div class="card-header">
        <el-button type="primary" @click="handleAdd">
          <font-awesome-icon :icon="['fas', 'plus']"/>
          新增标签
        </el-button>

      </div>
    </el-card>

    <!-- 标签列表 -->
    <el-card shadow="hover" class="content-card">
      <el-table :data="tags" stripe style="width: 100%">
        <el-table-column type="selection" width="55" />
        <el-table-column type="index" label="序号" width="80"/>
        <el-table-column prop="name" label="标签名称" min-width="100"/>
        <el-table-column prop="description" label="标签描述" min-width="200"/>
        <el-table-column prop="color" label="标签颜色" min-width="80">
          <template #default="scope">
            <div class="color-preview" :style="{backgroundColor: scope.row.color}"></div>
            <span class="color-value">{{ scope.row.color }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="useCount" label="使用次数" width="100"/>
        <el-table-column prop="createTime" label="创建时间" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="标签状态" width="100">
          <template #default="scope">
            <el-switch
                v-model="scope.row.status"
                :active-value="1"
                :inactive-value="0"
                @change="handleStatusChange(scope.row)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="deleted" label="是否已删除" width="120"
                         :filters="[{ text: '全部', value: '' },{ text: '已删除', value: 0 }, { text: '未删除', value: 1 }]"
                         :filter-method="filterMethod"
                         @filter-change="filterChange"
        >
          <template #default="scope">
            <el-tag :type="scope.row.deleted === 1 ? 'success': 'danger' ">
              {{ scope.row.deleted === 1 ? '未删除' : '已删除' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="300" fixed="right">
          <template #default="scope">
            <template v-if="scope.row.deleted === 1">
              <el-button type="primary" size="default" @click="handleEdit(scope.row)">
                编辑
              </el-button>
              <el-button type="danger" size="default" @click="handleDelete(scope.row.id)">
                删除
              </el-button>
              <el-button type="warning" size="default" @click="handlePermanentDelete(scope.row.id)">
                彻底删除
              </el-button>
            </template>
            <template v-else>
              <el-button type="success" size="default" @click="handleRestore(scope.row.id)">
                恢复
              </el-button>
              <el-button type="warning" size="default" @click="handlePermanentDelete(scope.row.id)">
                彻底删除
              </el-button>
            </template>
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
        <el-form-item label="标签名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入标签名称"/>
        </el-form-item>
        <el-form-item label="标签描述" prop="description">
          <el-input v-model="formData.description" type="textarea" :rows="3" placeholder="请输入标签描述"/>
        </el-form-item>
        <el-form-item label="标签颜色" prop="color">
          <div class="color-picker-container">
            <el-color-picker
                v-model="formData.color"
                show-alpha
                placeholder="请选择标签颜色"
                class="round-color-picker"
                color-format="hex"
            />
            <span class="color-code">{{ formData.color }}</span>
          </div>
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
import {tagApi} from '@/api/index.js'
import {formatDate} from '@/utils/date/index.js'
// 筛选方法
const filterMethod = (value, row) => {
  if (value === '') {
    return true;
  }
  return row.deleted === value;
};

// 筛选变化处理
const filterChange = (value) => {
  filterStatus.value = value[0] || '';
  currentPage.value = 1;
  loadTags();
};
const tags = ref([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)
// 筛选状态
const filterStatus = ref('')

// 对话框状态
const dialogVisible = ref(false)
const formRef = ref(null)
const dialogTitle = ref('新增标签')
const formData = ref({
  id: null,
  name: '',
  description: '',
  color: '#409EFF' // 设置默认颜色为Element Plus主题色
})

// 表单验证规则
const formRules = ref({
  name: [
    {required: true, message: '请输入标签名称', trigger: 'blur'},
    {min: 1, max: 15, message: '标签名称长度为1到10个字', trigger: 'blur'}
  ]
})

// 加载标签列表
const loadTags = async () => {
  try {
    // 从后端获取标签列表(后台)
    const response = await tagApi.getAdminTags(currentPage.value, pageSize.value, filterStatus.value)
    console.log(response)
    if (response.code !== 200) {
      ElMessage(response.message || "获取标签列表失败!")
      return
    }
    tags.value = response.data.record || []
    total.value = response.data.total || 0
  } catch (error) {
    ElMessage.error('加载标签列表失败, 请稍后重试')
  }
}

// 新增标签
const handleAdd = () => {
  dialogTitle.value = '新增标签'
  formData.value = {
    id: null,
    name: '',
    description: '',
    color: '#409EFF'
  }
  dialogVisible.value = true
}

// 编辑标签
const handleEdit = (row) => {
  dialogTitle.value = '编辑标签'
  formData.value = {...row}
  dialogVisible.value = true
}

// 删除标签
const handleDelete = (id) => {
  ElMessageBox.confirm('确定要删除该标签吗？', '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      // 调用后端API删除标签
      const response = await tagApi.deleteTag(id)
      if (response.code === 200) {
        // 从列表中移除
        tags.value = tags.value.filter(tag => tag.id !== id)
        total.value = tags.value.length
        ElMessage.success('删除成功')
      } else {
        ElMessage.error(response.message || '删除失败')
      }
    } catch (error) {

      ElMessage.error('删除标签失败, 请稍后重试')
    }
  }).catch(() => {
    // 取消删除
  })
}

// 恢复已删除标签
const handleRestore = (id) => {
  ElMessageBox.confirm('确定要恢复该标签吗?', '恢复确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'success'
  }).then(async () => {
    try {
      // 调用后端API恢复标签
      const response = await tagApi.restoreTag(id)
      if (response.code === 200) {
        // 重新加载标签列表
        await loadTags()
        ElMessage.success('恢复成功')
      } else {
        ElMessage.error(response.message || '恢复失败')
      }
    } catch (error) {
      ElMessage.error('恢复标签失败, 请稍后重试')
    }
  }).catch(() => {
    // 取消恢复
  })
}

// 彻底删除标签
const handlePermanentDelete = (id) => {
  ElMessageBox.confirm('确定要彻底删除该标签吗？此操作不可恢复！', '彻底删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'danger'
  }).then(async () => {
    try {
      // 调用后端API彻底删除标签
      const response = await tagApi.permanentDeleteTag(id)
      if (response.code === 200) {
        // 从列表中移除
        tags.value = tags.value.filter(tag => tag.id !== id)
        total.value = tags.value.length
        ElMessage.success('彻底删除成功')
      } else {
        ElMessage.error(response.message || '彻底删除失败')
      }
    } catch (error) {
      ElMessage.error('彻底删除标签失败, 请稍后重试')
    }
  }).catch(() => {
    // 取消彻底删除
  })
}

// 处理标签状态切换
const handleStatusChange = async (row) => {
  try {
    // 调用后端API更新标签状态
    console.log(row)
    const response = await tagApi.updateTagStatus(row.id, row.status)
    console.log(response)
    if (response.code === 200) {
      ElMessage.success(row.status === 1 ? '标签已启用' : '标签已禁用')
    } else {
      // 恢复原来的状态
      row.status = row.status === 1 ? 0 : 1
      ElMessage.error(response.message || '更新状态失败')
    }
  } catch (error) {
    // 恢复原来的状态
    row.status = row.status === 1 ? 0 : 1
    ElMessage.error('更新标签状态失败, 请稍后重试')
  }
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        if (formData.value.id) {
          // 编辑标签
          const response = await tagApi.updateTag(formData.value.id, formData.value)
          if (response.code === 200) {
            // 更新列表中的数据
            const index = tags.value.findIndex(tag => tag.id === formData.value.id)
            if (index > -1) {
              tags.value[index] = {...formData.value}
            }
            ElMessage.success('编辑成功')
          } else {
            ElMessage.error(response.message || '编辑失败')
          }
        } else {
          // 新增标签
          const response = await tagApi.createTag(formData.value)
          if (response.code === 200) {
            // 添加到列表中
            tags.value.unshift(response.data)
            total.value = tags.value.length
            ElMessage.success('新增成功')
          } else {
            ElMessage.error(response.message || '新增失败')
          }
        }
        dialogVisible.value = false
      } catch (error) {
        ElMessage.error(error.message || '保存标签失败, 请稍后重试')
      }
    }
  })
}

// 分页事件处理
const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  loadTags()
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  loadTags()
}

// 页面加载时初始化数据
onMounted(() => {
  loadTags()
})
</script>

<style scoped>
.admin-tag-management {
  max-width: 100%;
  padding: 0 20px;
}

@media (max-width: 768px) {
  .admin-tag-management {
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

.color-preview {
  display: inline-block;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  margin-right: 8px;
  border: 1px solid #dcdfe6;
  vertical-align: middle;
}

.color-value {
  vertical-align: middle;
  font-size: 14px;
}

.color-picker-container {
  display: flex;
  align-items: center;
  gap: 12px;
}

.round-color-picker {
  /* 设置圆形选择器 */
  --el-color-picker-trigger-size: 40px;
  --el-color-picker-panel-width: 220px;
}

.round-color-picker :deep(.el-color-picker__trigger) {
  border-radius: 50%;
  width: 40px;
  height: 40px;
  padding: 0;
}

.round-color-picker :deep(.el-color-picker__color) {
  border-radius: 50%;
}

.color-code {
  font-size: 14px;
  color: #606266;
  font-family: 'Courier New', Courier, monospace;
  background-color: #f5f7fa;
  padding: 4px 8px;
  border-radius: 4px;
  border: 1px solid #e4e7ed;
  min-width: 100px;
  display: inline-block;
  text-align: center;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}
</style>

