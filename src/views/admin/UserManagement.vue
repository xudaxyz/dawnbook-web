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
        <el-form-item label="昵称">
          <el-input
              v-model="searchForm.nickname"
              placeholder="请输入昵称"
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
        <el-form-item label="手机号">
          <el-input
              v-model="searchForm.phone"
              placeholder="请输入手机号"
              clearable
              style="width: 150px"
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

    <!-- 批量操作工具栏 -->
    <el-card shadow="hover" class="batch-action-card" v-if="selectedUsers.length > 0">
      <div class="batch-actions">
        <span>已选择 {{ selectedUsers.length }} 个用户</span>
        <el-button
            type="primary"
            size="small"
            @click="handleBatchEnable"
            style="margin-left: 10px"
        >
          批量启用
        </el-button>
        <el-button
            type="warning"
            size="small"
            @click="handleBatchDisable"
            style="margin-left: 10px"
        >
          批量禁用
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

    <!-- 用户列表 -->
    <el-card shadow="hover" class="content-card">
      <el-table
          :data="users"
          stripe
          style="width: 100%"
          @selection-change="handleSelectionChange"
          @sort-change="handleSortChange"
      >
        <el-table-column type="selection" width="45"/>
        <el-table-column type="index" label="序号" width="55"/>
        <el-table-column prop="username" label="用户名" width="150"/>
        <el-table-column prop="nickname" label="昵称" width="120"/>
        <el-table-column prop="email" label="邮箱" width="180"/>
        <el-table-column prop="phone" label="手机号" width="120" align="center"/>
        <el-table-column prop="role" label="角色" width="80" align="center">
          <template #default="scope">
            <el-tag :type="scope.row.role === 0 ? 'primary' : 'info'">
              {{ scope.row.role === 0 ? '管理员' : '普通用户' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template #default="scope">
            <el-switch
                v-model="scope.row.status"
                :active-value="1"
                :inactive-value="0"
                @change="handleStatusChange(scope.row)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="注册时间" width="150" sortable>
          <template #default="scope">
            {{ formatDate(scope.row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column prop="lastLoginTime" label="最后登录时间" width="150" sortable>
          <template #default="scope">
            {{ scope.row.lastLoginTime ? formatDate(scope.row.lastLoginTime) : '从未登录' }}
          </template>
        </el-table-column>
        <el-table-column prop="lastLoginIp" label="上次登录IP" width="120"/>
        <el-table-column label="操作" width="330" fixed="right" header-align="center">
          <template #default="scope">
            <el-button
                type="primary"
                size="default"
                @click="handleDetail(scope.row)"
                style="margin-right: 8px"
            >
              详情
            </el-button>
            <el-button
                type="warning"
                size="default"
                @click="handleToggleRole(scope.row)"
                style="margin-right: 8px"
            >
              {{ scope.row.role === 0 ? '取消管理员' : '设为管理员' }}
            </el-button>
            <el-dropdown>
              <el-button type="default">
                更多操作
                <font-awesome-icon :icon="['fas', 'chevron-down']" />
              </el-button>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="handleEdit(scope.row)">编辑</el-dropdown-item>
                  <el-dropdown-item @click="handleResetPassword(scope.row)">重置密码</el-dropdown-item>
                  <el-dropdown-item @click="handleDelete(scope.row)">删除</el-dropdown-item>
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
  </div>
</template>

<script setup>
import {ref, reactive} from 'vue'
import {ElMessage, ElMessageBox} from 'element-plus'
import {useRouter} from 'vue-router'
import {userApi} from '@/api/index.js'
import {formatDate} from "@/utils/date/index.js";
import {FontAwesomeIcon} from "@fortawesome/vue-fontawesome";

const router = useRouter()

// 搜索表单
const searchForm = reactive({
  username: '',
  email: '',
  phone: '',
  role: '',
  status: ''
})

// 排序信息
const sortInfo = reactive({
  prop: '',
  order: ''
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

    // 添加排序参数
    if (sortInfo.prop) {
      params.sortBy = sortInfo.prop
      params.sortOrder = sortInfo.order === 'ascending' ? 'ASC' : 'DESC'
    }

    // 移除空值
    Object.keys(params).forEach(key => {
      if (params[key] === '' || params[key] === null || params[key] === undefined) {
        delete params[key]
      }
    })

    const response = await userApi.getUsers(params)
    console.log("response", response)
    users.value = response.data.record || []
    pagination.total = response.data.total || 0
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
  // 重置排序
  sortInfo.prop = ''
  sortInfo.order = ''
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

// 排序改变
const handleSortChange = (sort) => {
  sortInfo.prop = sort.prop
  sortInfo.order = sort.order
  getUsers()
}

// 选中用户变化
const handleSelectionChange = (selection) => {
  selectedUsers.value = selection
}

// 查看用户详情
const handleDetail = (row) => {
  // 跳转到用户详情页面
  router.push(`/admin/users/${row.id}/detail`)
}

// 编辑用户
const handleEdit = (row) => {
  // 跳转到编辑页面
  router.push(`/admin/users/${row.id}/edit`)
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

// 重置密码
const handleResetPassword = async (row) => {
  try {
    await ElMessageBox.confirm('确定要重置该用户的密码吗？新密码将随机生成。', '重置密码确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })

    const response = await userApi.resetUserPassword(row.id)
    ElMessage.success(response.message || "密码重置成功")
    console.log('新密码:', response.data)
  } catch (error) {
    if (error === 'cancel') return
    ElMessage.error('重置密码失败: ' + (error.response?.data?.message || error.message))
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

// 批量启用
const handleBatchEnable = async () => {
  try {
    const userIds = selectedUsers.value.map(user => user.id)
    await userApi.batchUpdateUserStatus(userIds, 1)
    ElMessage.success('批量启用成功')
    await getUsers()
    selectedUsers.value = []
  } catch (error) {
    ElMessage.error('批量启用失败: ' + (error.response?.data?.message || error.message))
  }
}

// 批量禁用
const handleBatchDisable = async () => {
  try {
    const userIds = selectedUsers.value.map(user => user.id)
    await userApi.batchUpdateUserStatus(userIds, 0)
    ElMessage.success('批量禁用成功')
    await getUsers()
    selectedUsers.value = []
  } catch (error) {
    ElMessage.error('批量禁用失败: ' + (error.response?.data?.message || error.message))
  }
}

// 批量删除
const handleBatchDelete = async () => {
  try {
    await ElMessageBox.confirm('确定要批量删除这些用户吗？删除后不可恢复!', '批量删除确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'danger'
    })

    const userIds = selectedUsers.value.map(user => user.id)
    await userApi.batchDeleteUsers(userIds)
    ElMessage.success('批量删除成功')
    await getUsers()
    selectedUsers.value = []
  } catch (error) {
    if (error === 'cancel') return
    ElMessage.error('批量删除失败: ' + (error.response?.data?.message || error.message))
  }
}

getUsers()
</script>

<style scoped>
.admin-user-management {
  width: 100%;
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

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}
</style>
