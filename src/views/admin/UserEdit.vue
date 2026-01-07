<template>
  <div class="user-edit-page">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1 class="page-title">编辑用户</h1>
      <el-button 
        type="default" 
        plain 
        @click="handleBack" 
        class="back-button"
      >
        <font-awesome-icon :icon="['fas', 'arrow-left']" />
        返回
      </el-button>
    </div>

    <!-- 编辑卡片 -->
    <el-card 
      shadow="hover" 
      class="edit-card"
      :body-style="{ padding: '0' }"
    >
      <!-- 卡片头部 -->
      <div class="card-header">
        <span class="card-title">用户信息编辑</span>
        <span v-if="editForm" class="user-username">
          当前用户: {{ editForm.username }}
        </span>
      </div>

      <!-- 加载状态 -->
      <div v-if="loading" class="loading-container">
        <el-skeleton :rows="15" animated />
      </div>
      
      <!-- 编辑表单 -->
      <el-form
          v-else-if="editForm"
          :model="editForm"
          :rules="rules"
          ref="editFormRef"
          label-width="120px"
          class="edit-form"
      >
        <!-- 基础信息区域 -->
        <div class="form-section">
          <h3 class="section-title">基础信息</h3>
          <div class="form-row">
            <el-form-item label="用户名" prop="username" class="form-item form-item-sm">
              <el-input 
                v-model="editForm.username" 
                placeholder="请输入用户名" 
                disabled 
                class="form-input-sm"
              />
            </el-form-item>
            
            <el-form-item label="昵称" prop="nickname" class="form-item form-item-sm">
              <el-input 
                v-model="editForm.nickname" 
                placeholder="请输入昵称" 
                class="form-input-sm"
              />
            </el-form-item>
            
            <el-form-item label="邮箱" prop="email" class="form-item form-item-sm">
              <el-input 
                v-model="editForm.email" 
                placeholder="请输入邮箱" 
                type="email" 
                class="form-input-sm"
              />
            </el-form-item>
          </div>
          
          <div class="form-row">
            <el-form-item label="手机号" prop="phone" class="form-item form-item-sm">
              <el-input 
                v-model="editForm.phone" 
                placeholder="请输入手机号" 
                class="form-input-sm"
              />
            </el-form-item>
            
            <el-form-item label="角色" prop="role" class="form-item form-item-sm">
              <el-select 
                v-model="editForm.role" 
                placeholder="请选择角色" 
                class="form-select-sm"
              >
                <el-option label="管理员" :value="0" />
                <el-option label="普通用户" :value="1" />
              </el-select>
            </el-form-item>
            
            <el-form-item label="状态" prop="status" class="form-item form-item-sm">
              <el-select 
                v-model="editForm.status" 
                placeholder="请选择状态" 
                class="form-select-sm"
              >
                <el-option label="启用" :value="1" />
                <el-option label="禁用" :value="0" />
              </el-select>
            </el-form-item>
          </div>
          
          <div class="form-row">
            <el-form-item label="性别" prop="gender" class="form-item form-item-sm">
              <el-select 
                v-model="editForm.gender" 
                placeholder="请选择性别" 
                class="form-select-sm"
              >
                <el-option label="未知" :value="0" />
                <el-option label="男" :value="1" />
                <el-option label="女" :value="2" />
              </el-select>
            </el-form-item>
            
            <el-form-item label="出生日期" prop="birthDate" class="form-item form-item-sm">
              <el-date-picker
                  v-model="editForm.birthDate"
                  type="date"
                  placeholder="选择出生日期"
                  clearable
                  class="form-date-sm"
              />
            </el-form-item>
          </div>
        </div>
        
        <!-- 个人信息区域 -->
        <div class="form-section">
          <h3 class="section-title">个人信息</h3>
          <div class="form-row">
            <el-form-item label="所在地" prop="location" class="form-item form-item-sm">
              <el-input 
                v-model="editForm.location" 
                placeholder="请输入所在地" 
                class="form-input-sm"
              />
            </el-form-item>
            
            <el-form-item label="个人网站" prop="website" class="form-item form-item-sm">
              <el-input 
                v-model="editForm.website" 
                placeholder="请输入个人网站" 
                class="form-input-sm"
              />
            </el-form-item>
          </div>
          
          <el-form-item label="个人签名" prop="signature" class="form-item full-width">
            <el-input
                v-model="editForm.signature"
                placeholder="请输入个人签名"
                type="textarea"
                :rows="2"
                class="form-textarea-sm"
            />
          </el-form-item>
          
          <el-form-item label="个人简介" prop="profile" class="form-item full-width">
            <el-input
                v-model="editForm.profile"
                placeholder="请输入个人简介"
                type="textarea"
                :rows="4"
                class="form-textarea-sm"
            />
          </el-form-item>
          
          <el-form-item label="隐私设置" prop="privacy" class="form-item full-width">
            <el-input
                v-model="editForm.privacy"
                placeholder="请输入隐私设置"
                type="textarea"
                :rows="2"
                class="form-textarea-sm"
            />
          </el-form-item>
        </div>
        
        <!-- 操作按钮 -->
        <div class="form-actions">
          <el-button @click="handleCancel" class="action-button">取消</el-button>
          <el-button type="primary" @click="handleSubmit" class="action-button primary">保存</el-button>
        </div>
      </el-form>
      
      <!-- 错误状态 -->
      <div v-else class="error-container">
        <el-empty description="用户信息加载失败" />
        <el-button type="primary" @click="loadUserInfo" class="retry-button">重新加载</el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { userApi } from '@/api/index.js'

const route = useRoute()
const router = useRouter()
const loading = ref(true)
const editFormRef = ref(null)
const editForm = ref(null)

// 表单验证规则
const rules = reactive({
  nickname: [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { min: 2, max: 20, message: '昵称长度应在2-20个字符之间', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号格式', trigger: 'blur' }
  ],
  role: [
    { required: true, message: '请选择角色', trigger: 'change' }
  ],
  status: [
    { required: true, message: '请选择状态', trigger: 'change' }
  ]
})

// 加载用户信息
const loadUserInfo = async () => {
  const userId = route.params.id
  if (!userId) {
    ElMessage.error('用户ID不存在')
    await router.push('/admin/user-management')
    return
  }
  
  loading.value = true
  try {
    const response = await userApi.getUserDetail(userId)
    // 确保editForm是响应式对象
    if (response.data) {
      editForm.value = { ...response.data }
    } else {
      ElMessage.error('用户信息为空')
      editForm.value = null
    }
  } catch (error) {
    ElMessage.error('加载用户信息失败: ' + (error.response?.data?.message || error.message))
    editForm.value = null
  } finally {
    loading.value = false
  }
}

// 提交表单
const handleSubmit = async () => {
  if (!editFormRef.value) return
  
  await editFormRef.value.validate(async (valid, fields) => {
    if (valid) {
      try {
        const userId = route.params.id
        await userApi.updateUser(userId, editForm.value)
        ElMessage.success('保存成功')
        await router.push('/admin/users')
      } catch (error) {
        ElMessage.error('保存失败: ' + (error.response?.data?.message || error.message))
      }
    } else {
      console.log('表单验证失败:', fields)
    }
  })
}

// 返回按钮
const handleBack = () => {
  router.push('/admin/users')
}

// 取消编辑
const handleCancel = () => {
  router.push('/admin/users')
}

// 页面加载时获取用户信息
onMounted(() => {
  loadUserInfo()
})
</script>

<style scoped>
.user-edit-page {
  width: 100%;
  min-height: calc(100vh - 120px);
  padding: 30px 20px;
  box-sizing: border-box;
  background-color: var(--background-color, #f8fafc);
}

/* 页面头部 */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--border-color, #e2e8f0);
}

.back-button {
  transition: all 0.3s ease;
  padding: 8px 16px;
}

.back-button:hover {
  background-color: var(--hover-background, #f1f5f9);
  transform: translateX(-2px);
}

.page-title {
  font-size: 28px;
  color: var(--text-color, #1e293b);
  font-weight: 700;
  margin: 0;
  flex: 1;
}

/* 编辑卡片 */
.edit-card {
  background-color: var(--card-background, #ffffff);
  border-radius: var(--border-radius-lg, 12px);
  box-shadow: var(--shadow-md, 0 4px 6px -1px rgba(0, 0, 0, 0.1));
  overflow: hidden;
  transition: all 0.3s ease;
}

.edit-card:hover {
  box-shadow: var(--shadow-lg, 0 10px 15px -3px rgba(0, 0, 0, 0.1));
}

/* 卡片头部 */
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 30px;
  border-bottom: 1px solid var(--border-color, #e2e8f0);
  background-color: rgba(248, 250, 252, 0.5);
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-color, #1e293b);
}

.user-username {
  font-size: 14px;
  color: var(--text-secondary-color, #64748b);
  background-color: var(--hover-background, #f1f5f9);
  padding: 6px 12px;
  border-radius: var(--border-radius-md, 8px);
}

/* 加载状态 */
.loading-container {
  padding: 40px 30px;
}

/* 编辑表单 */
.edit-form {
  padding: 30px;
}

/* 表单区域 */
.form-section {
  margin-bottom: 40px;
  padding-bottom: 30px;
  border-bottom: 1px solid var(--border-color, #e2e8f0);
}

.form-section:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-color, #1e293b);
  margin-bottom: 20px;
  padding-left: 8px;
  border-left: 3px solid var(--primary-color, #3b82f6);
}

/* 表单行 */
.form-row {
  display: flex;
  gap: 15px;
  margin-bottom: 15px;
  flex-wrap: wrap;
}

.form-item {
  flex: 1;
  min-width: 300px;
}

.form-item.form-item-sm {
  flex: 1;
  min-width: 250px;
  max-width: 350px;
}

.form-item.full-width {
  flex: 100%;
  min-width: 100%;
}

/* 表单元素 */
.form-input,
.form-select,
.form-date {
  width: 100%;
  border-radius: var(--border-radius-md, 8px);
  transition: all 0.3s ease;
}

.form-input-sm,
.form-select-sm,
.form-date-sm {
  width: 100%;
  border-radius: var(--border-radius-md, 8px);
  transition: all 0.3s ease;
  font-size: 14px;
}

.form-textarea {
  width: 100%;
  border-radius: var(--border-radius-md, 8px);
  resize: vertical;
  transition: all 0.3s ease;
}

.form-textarea-sm {
  width: 100%;
  border-radius: var(--border-radius-md, 8px);
  resize: vertical;
  transition: all 0.3s ease;
  font-size: 14px;
}

.form-input:focus,
.form-select:focus,
.form-date:focus,
.form-textarea:focus,
.form-input-sm:focus,
.form-select-sm:focus,
.form-date-sm:focus,
.form-textarea-sm:focus {
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

/* 操作按钮 */
.form-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 40px;
  padding-top: 20px;
  border-top: 1px solid var(--border-color, #e2e8f0);
  gap: 12px;
}

.action-button {
  padding: 10px 24px;
  border-radius: var(--border-radius-md, 8px);
  font-weight: 500;
  transition: all 0.3s ease;
}

.action-button:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md, 0 4px 6px -1px rgba(0, 0, 0, 0.1));
}

.action-button.primary {
  background-color: var(--primary-color, #3b82f6);
  border-color: var(--primary-color, #3b82f6);
}

.action-button.primary:hover {
  background-color: #2563eb;
  border-color: #2563eb;
}

/* 错误状态 */
.error-container {
  padding: 60px 30px;
  text-align: center;
}

.retry-button {
  margin-top: 20px;
  padding: 10px 24px;
  border-radius: var(--border-radius-md, 8px);
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .form-item.form-item-sm {
    min-width: 200px;
    max-width: 300px;
  }
}

@media (max-width: 768px) {
  .user-edit-page {
    padding: 20px 15px;
  }

  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .back-button {
    margin-right: 0;
  }

  .card-header {
    padding: 15px 20px;
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }

  .edit-form {
    padding: 20px;
  }

  .form-row {
    flex-direction: column;
    gap: 15px;
  }

  .form-item {
    min-width: 100%;
  }

  .form-item.form-item-sm {
    min-width: 100%;
    max-width: 100%;
  }

  .form-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .action-button {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .page-title {
    font-size: 24px;
  }

  .card-title {
    font-size: 16px;
  }

  .section-title {
    font-size: 14px;
  }
}
</style>