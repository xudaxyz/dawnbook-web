<template>
  <div class="admin-user-management">
    <h1 class="admin-page-title">用户管理</h1>

    <!-- 搜索和筛选栏 -->
    <el-card shadow="hover" class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="用户名">
          <el-input
              v-model="searchForm.username"
              placeholder="请输入用户名"
              clearable
              style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input
              v-model="searchForm.email"
              placeholder="请输入邮箱"
              clearable
              style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="角色">
          <el-select
              v-model="searchForm.role"
              placeholder="请选择角色"
              clearable
              style="width: 120px"
          >
            <el-option label="管理员" :value="0"/>
            <el-option label="普通用户" :value="1"/>
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select
              v-model="searchForm.status"
              placeholder="请选择状态"
              clearable
              style="width: 120px"
          >
            <el-option label="启用" :value="1"/>
            <el-option label="禁用" :value="0"/>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 用户列表 -->
    <el-card shadow="hover" class="content-card">
      <el-table
          :data="users"
          stripe
          style="width: 100%"
          @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55"/>
        <el-table-column type="index" label="序号" width="80"/>
        <el-table-column prop="username" label="用户名" width="150"/>
        <el-table-column prop="nickname" label="昵称" width="150"/>
        <el-table-column prop="email" label="邮箱" min-width="150"/>
        <el-table-column prop="role" label="角色" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.role === 0 ? 'primary' : 'info'">
              {{ scope.row.role === 0 ? '管理员' : '普通用户' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-switch
                v-model="scope.row.status"
                :active-value="1"
                :inactive-value="0"
                @change="handleStatusChange(scope.row)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="注册时间" width="180">
          <template #default="scope">
            {{ formatDate(scope.row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="lastLoginTime" label="最后登录时间" width="180">
          <template #default="scope">
            {{ scope.row.lastLoginTime ? formatDate(scope.row.lastLoginTime) : '从未登录' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="350" fixed="right">
          <template #default="scope">
            <el-button
                type="primary"
                size="default"
                @click="handleEdit(scope.row)"
                style="margin-right: 8px"
            >
              编辑
            </el-button>
            <el-button
                :type="scope.row.role === 0 ? 'warning' : 'success'"
                size="default"
                @click="handleToggleRole(scope.row)"
                style="margin-right: 8px"
            >
              {{ scope.row.role === 0 ? '取消管理员' : '设为管理员' }}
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
  </div>
</template>

<script setup>
import {ref, reactive} from 'vue'
import {ElMessage, ElMessageBox} from 'element-plus'
import {userApi} from '@/api/index.js'
import {formatDate} from "@/utils/date/index.js";

// 搜索表单
const searchForm = reactive({
  username: '',
  email: '',
  role: '',
  status: ''
})

// 用户列表
const users = ref([])

// 分页信息
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 0
})

// 选中的用户
const selectedUsers = ref([])

// 获取用户列表
const getUsers = async () => {
  try {
    const params = {
      pageNum: pagination.currentPage,
      pageSize: pagination.pageSize,
      ...searchForm
    }

    // 移除空值
    Object.keys(params).forEach(key => {
      if (params[key] === '' || params[key] === null || params[key] === undefined) {
        delete params[key]
      }
    })

    const response = await userApi.getUsers(params)
    users.value = response.data.data || []
    pagination.total = response.data.length || 0
  } catch (error) {
    ElMessage.error('获取用户列表失败: ' + (error.response?.data?.message || error.message))
  }
}

// 搜索
const handleSearch = () => {
  pagination.currentPage = 1
  getUsers()
}

// 重置搜索
const resetSearch = () => {
  // 重置表单
  Object.keys(searchForm).forEach(key => {
    searchForm[key] = ''
  })
  pagination.currentPage = 1
  getUsers()
}

// 分页大小改变
const handleSizeChange = (size) => {
  pagination.pageSize = size
  getUsers()
}

// 页码改变
const handleCurrentChange = (current) => {
  pagination.currentPage = current
  getUsers()
}

// 选中用户变化
const handleSelectionChange = (selection) => {
  selectedUsers.value = selection
}

// 编辑用户
const handleEdit = (row) => {
  // 实际项目中应该跳转到编辑页面
  ElMessage.success('编辑功能开发中')
}

// 切换角色
const handleToggleRole = async (row) => {
  try {
    const newRole = row.role === 0 ? 1 : 0
    const response = await userApi.updateUserRole(row.id, {role: newRole})
    if (response.code !== 200) {
      ElMessage.error(response.message || row.role === 1 ? '取消管理员成功' : '设为管理员成功')
    }
    ElMessage.success(response.message || "操作成功")
    await getUsers()
  } catch (error) {
    ElMessage.error('操作失败: ' + (error.response?.data?.message || error.message))
  }
}

// 切换状态
const handleStatusChange = async (row) => {
  try {
    const response = await userApi.updateUserStatus(row.id, {status: row.status})
    if (response.code !== 200) {
      ElMessage.error(response.message || "修改状态失败")
    }
    ElMessage.success(response.message || "操作成功")
  } catch (error) {
    // 恢复原来的状态
    row.status = row.status === 1 ? 0 : 1
    ElMessage.error('操作失败: ' + (error.response?.data?.message || error.message))
  }
}

// 删除用户
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除这个用户吗？删除后不可恢复!', '删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    await userApi.deleteUser(row.id)
    ElMessage.success('删除成功')
    await getUsers()
  } catch (error) {
    if (error === 'cancel') return
    ElMessage.error('删除失败: ' + (error.response?.data?.message || error.message))
  }
}

getUsers()
</script>

<style scoped>
.admin-user-management {
  width: 100%;
  padding: 0 20px;
}

@media (max-width: 768px) {
  .admin-user-management {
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

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>
