<template>
  <div class="admin-login-container">
    <div class="admin-login-box">
      <div class="admin-login-header">
        <h2 class="admin-login-title">Dawn Admin</h2>
        <p class="admin-login-subtitle">管理员登录</p>
      </div>
      <el-form
          ref="loginFormRef"
          :model="loginForm"
          :rules="loginRules"
          class="admin-login-form"
      >
        <el-form-item prop="username">
          <el-input
              v-model="loginForm.username"
              placeholder="请输入用户名"
              prefix-icon=""
              size="large"
              autocomplete="off"
          >
            <template #prefix>
              <font-awesome-icon :icon="['fas', 'user']"/>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item prop="password">
          <el-input
              v-model="loginForm.password"
              type="password"
              placeholder="请输入密码"
              size="large"
              show-password
          >
            <template #prefix>
              <font-awesome-icon :icon="['fas', 'lock']"/>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item>
          <el-button
              type="primary"
              :loading="isLoading"
              @click="handleLogin"
              class="admin-login-btn"
              size="large"
          >
            登录
          </el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import {ref, reactive} from 'vue'
import {useRouter} from 'vue-router'
import {ElMessage} from 'element-plus'
import {useAuthStore} from '@/stores/auth'
import {authApi} from "@/api/services/admin/admin-auth.js";

const router = useRouter()
const loginFormRef = ref()
const isLoading = ref(false)
const authStore = useAuthStore()

const loginForm = reactive({
  username: '',
  password: ''
})

const loginRules = {
  username: [
    {required: true, message: '请输入用户名', trigger: 'blur'},
    {min: 3, max: 20, message: '用户名长度在3到10个字', trigger: 'blur'}
  ],
  password: [
    {required: true, message: '请输入密码', trigger: 'blur'},
    {min: 6, max: 32, message: '密码长度为6到16个字符', trigger: 'blur'}
  ]
}

const handleLogin = async () => {
  if (!loginFormRef.value) return

  await loginFormRef.value.validate(async (valid) => {
    if (valid) {
      isLoading.value = true
      try {
        // 调用后端登录API获取token和用户信息
        const response = await authApi.adminLogin(loginForm)

        // 检查响应是否成功
        if (response.code === 200) {
          // 登录成功, 更新本地状态
          authStore.adminLogin(response.data.accessToken, response.data.refreshToken, response.data.user)
          ElMessage.success('登录成功')
          // 登录成功后跳转到后台首页或重定向页面
          const redirectPath = router.currentRoute.value.query.redirect || '/admin/dashboard'
          await router.push(redirectPath)
        } else {
          ElMessage.error(response.message)
        }
      } catch (error) {
        ElMessage.error(error.response?.data?.message || '登录失败, 请检查用户名和密码')
      } finally {
        isLoading.value = false
      }
    }
  })
}
</script>

<style scoped>
.admin-login-container {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding-top: 15vh;
  height: 100vh;
  background-size: cover;
  background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%) center;
}

.admin-login-box {
  width: 350px;
  padding: 40px;
  background-color: rgba(30, 41, 59, 0.95);
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(148, 163, 184, 0.1);
}

.admin-login-header {
  text-align: center;
  margin-bottom: 30px;
}

.admin-login-title {
  margin: 0 0 10px 0;
  color: #f1f5f9;
  font-size: 28px;
  font-weight: bold;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.admin-login-subtitle {
  margin: 0;
  color: #94a3b8;
  font-size: 14px;
}

.admin-login-form {
  width: 100%;
}

.admin-login-form :deep(.el-input__wrapper) {
  background-color: rgba(30, 41, 59, 0.8);
  border-color: rgba(148, 163, 184, 0.5);
  transition: all 0.3s ease;
}

.admin-login-form :deep(.el-input__wrapper:hover) {
  background-color: rgba(30, 41, 59, 1);
  border-color: rgba(96, 165, 250, 0.5);
}

.admin-login-form :deep(.el-input__wrapper.is-focus) {
  background-color: rgba(30, 41, 59, 1);
  border-color: #60a5fa;
  box-shadow: 0 0 0 2px rgba(96, 165, 250, 0.3);
  outline: none;
}

.admin-login-form :deep(.el-input__wrapper:not(.is-focus)) {
  background-color: rgba(30, 41, 59, 0.8);
  border-color: rgba(148, 163, 184, 0.3);
}

.admin-login-form :deep(.el-input__inner) {
  color: #f9f1f3;
}

.admin-login-form :deep(.el-input__placeholder) {
  color: rgba(148, 163, 184, 0.5);
}

.admin-login-btn {
  width: 100%;
  height: 44px;
  background: linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%);
  border: none;
  font-size: 16px;
  font-weight: bold;
  transition: all 0.3s ease;
}

.admin-login-btn:hover {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
  transform: translateY(-1px);
}

.admin-login-btn:active {
  transform: translateY(0);
}

/* 自定义Font Awesome图标颜色 */
.admin-login-form :deep(.el-input__prefix-inner .fa-solid) {
  color: rgba(148, 163, 184, 0.6);
}
</style>
