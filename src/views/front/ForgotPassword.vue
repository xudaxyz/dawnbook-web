<template>
  <div class="forgot-password-container">
    <div class="forgot-password-form-wrapper">
      <!-- 标题区域 -->
      <div class="forgot-password-header">
        <h1 class="logo-text" @click="goToHome" title="去首页">Dawn&nbsp;<span>Book</span></h1>
        <p class=" forgot-password-subtitle">找回您的密码</p>
      </div>

      <!-- 忘记密码表单 -->
      <el-form ref="forgotPasswordFormRef" :model="formData" :rules="rules" class="forgot-password-form">
        <el-form-item prop="email" class="form-item">
          <el-input
              v-model="formData.email"
              placeholder="请输入您的邮箱"
              class=" form-input"
              type="email"
              auto-complete="email"
          >
            <template #prefix>
              <font-awesome-icon :icon="['fas', 'envelope']" size="1x"></font-awesome-icon>
            </template>
          </el-input>
        </el-form-item>

        <!-- 验证码输入框 -->
        <el-form-item prop="emailCaptcha" class="form-item">
          <div class="captcha-container">
            <el-input
                v-model="formData.emailCaptcha"
                placeholder="请输入验证码"
                class="form-input captcha-input"
                maxlength="6"
            />
            <el-button
                type="primary"
                :disabled="countdown > 0"
                @click="sendEmailCaptcha"
                class="send-captcha-btn"
                size="large"
            >
              {{ countdown > 0 ? `${countdown}秒后重发` : '获取验证码' }}
            </el-button>
          </div>
        </el-form-item>

        <!-- 新密码输入框 -->
        <el-form-item prop="newPassword" class="form-item">
          <el-input
              v-model="formData.newPassword"
              type="password"
              placeholder="请设置新密码(至少6位字符)"
              class="form-input"
              show-password
              auto-complete="new-password"
          >
            <template #prefix>
              <font-awesome-icon :icon="['fas', 'lock']" size="1x"></font-awesome-icon>
            </template>
          </el-input>
        </el-form-item>

        <!-- 确认新密码输入框 -->
        <el-form-item prop="confirmPassword" class="form-item">
          <el-input
              v-model="formData.confirmPassword"
              type="password"
              placeholder="请再次输入新密码"
              class="form-input"
              show-password
              auto-complete="new-password"
              @keyup.enter="handleResetPassword"
          >
            <template #prefix>
              <font-awesome-icon :icon="['fas', 'check']" size="1x"></font-awesome-icon>
            </template>
          </el-input>
        </el-form-item>

        <!-- 重置密码按钮 -->
        <el-button
            type="primary"
            style="width: 100%"
            @click="handleResetPassword"
            :loading="loading"
            class="reset-password-button"
        >
          重置密码
        </el-button>

        <!-- 登录账号提示 -->
        <div class="login-prompt">
          <span>想起密码了？</span>
          <span class="login-link" @click="goToLogin">立即登录</span>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import {ref, reactive} from 'vue'
import {useRouter} from 'vue-router'
import {ElMessage} from 'element-plus'
import {authApi} from '../../api/index.js';

const router = useRouter()
const forgotPasswordFormRef = ref(null)
const loading = ref(false)

// 表单数据
const formData = reactive({
  email: '',
  emailCaptcha: '',
  newPassword: '',
  confirmPassword: ''
})

// 邮箱验证码倒计时
const countdown = ref(0);

// 表单验证规则
const rules = {
  email: [
    {required: true, message: '请输入邮箱地址', trigger: 'blur'},
    {type: 'email', message: '请输入有效的邮箱地址', trigger: 'blur'}
  ],
  emailCaptcha: [
    {required: true, message: '请输入验证码', trigger: 'blur'},
    {len: 6, message: '验证码为6位', trigger: 'blur'}
  ],
  newPassword: [
    {required: true, message: '请设置新密码', trigger: 'blur'},
    {min: 6, message: '密码长度不能少于6位', trigger: 'blur'}
  ],
  confirmPassword: [
    {required: true, message: '请确认新密码', trigger: 'blur'},
    {
      validator: (_rule, value, callback) => {
        if (value !== formData.newPassword) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

// 跳转到首页
const goToHome = () => {
  router.push('/')
}

// 跳转到登录页面
const goToLogin = () => {
  router.push('/login')
}

// 发送邮箱验证码
const sendEmailCaptcha = async () => {
  // 验证邮箱
  const validateResult = await forgotPasswordFormRef.value.validateField('email');
  if (validateResult) {
    return;
  }

  try {
    // 调用发送邮箱验证码API
    const response = await authApi.sendEmailVerificationCode({email: formData.email});
    if (response.code === 200) {
      ElMessage.success('验证码已发送到邮箱, 请查收');

      // 开始倒计时
      countdown.value = 60;
      const timer = setInterval(() => {
        countdown.value--;
        if (countdown.value <= 0) {
          clearInterval(timer);
        }
      }, 1000);
    } else {
      ElMessage.error(response.message || '发送验证码失败, 请重试');
    }
  } catch (error) {
    ElMessage.error('发送验证码失败, 请重试');
  }
}

// 处理重置密码
const handleResetPassword = async () => {
  forgotPasswordFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        // 构建重置密码请求数据
        const resetData = {
          email: formData.email,
          captchaCode: formData.emailCaptcha,
          newPassword: formData.newPassword,
          confirmPassword: formData.confirmPassword
        };

        const response = await authApi.resetPassword(resetData);

        if (response.code === 200) {
          ElMessage({message: '密码重置成功！即将跳转到登录页面...', type: 'success', duration: 2000});
          // 重置成功后跳转到登录�?
          setTimeout(() => {
            router.push('/login');
          }, 2000);
        } else {
          ElMessage.error(response.message || '密码重置失败, 请稍后再试');
        }
      } catch (error) {
        ElMessage.error(error.message || '网络请求失败, 请检查网络连接或稍后重试');
      } finally {
        loading.value = false;
      }
    } else {

    }
  })
}
</script>

<style scoped>
.forgot-password-container {
  display: flex;
  justify-content: center;
  padding: 20px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  margin-top: 60px;
  width: 100%;
}

.forgot-password-form-wrapper {
  width: 100%;
  max-width: 350px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 30px;
}

.forgot-password-header {
  text-align: center;
  margin-bottom: 24px;
}

.logo-text {
  font-size: 28px;
  font-weight: bold;
  color: #1a1a1a;
  margin: 0 0 12px 0;
  cursor: pointer;
  user-select: none;
}

.logo-text span {
  color: #667eea;
}

.forgot-password-subtitle {
  font-size: 14px;
  color: #4b5563;
  margin: 0;
  font-weight: 400;
}

.forgot-password-form {
  width: 100%;
}

.form-item {
  margin: 0 0 20px 0 !important;
  min-height: auto;
  padding: 0;
}

.form-input {
  border-radius: 6px;
  height: 44px;
  font-size: 14px;
}

.captcha-container {
  display: flex;
  gap: 12px;
  align-items: center;
}

.captcha-input {
  flex: 1;
}

.send-captcha-btn {
  width: 150px;
  height: 44px;
  font-size: 14px;
  border-radius: 6px;
  font-weight: 500;
}

.send-captcha-btn:disabled {
  cursor: not-allowed;
  opacity: 0.7;
}

.reset-password-button {
  height: 44px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 6px;
  margin-bottom: 20px;
  background: #667eea;
  border: none;
}

.reset-password-button.is-loading {
  background: #4a5568;
}

.login-prompt {
  text-align: center;
  font-size: 14px;
  color: #4b5563;
  margin-top: 16px;
}

.login-link {
  color: #667eea;
  font-weight: 600;
  cursor: pointer;
  margin-left: 4px;
}

@media (max-width: 768px) {
  .forgot-password-form-wrapper {
    max-width: 350px;
    padding: 24px;
  }

  .logo-text {
    font-size: 24px;
  }
}

@media (max-width: 400px) {
  .forgot-password-container {
    padding: 16px;
  }

  .forgot-password-form-wrapper {
    padding: 20px;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }

  .logo-text {
    font-size: 22px;
    margin: 0 0 10px 0;
  }

  .forgot-password-subtitle {
    font-size: 13px;
  }

  .forgot-password-header {
    margin-bottom: 20px;
  }

  .forgot-password-form {
    padding: 16px;
  }

  .captcha-container {
    flex-direction: column;
    gap: 12px;
  }

  .send-captcha-btn {
    width: 100%;
    height: 42px;
  }

  .form-item {
    margin: 0 0 16px 0 !important;
  }

  .reset-password-button {
    height: 42px;
    margin-bottom: 16px;
  }

  .login-prompt {
    margin-top: 20px;
    font-size: 13px;
  }
}

@media (max-width: 360px) {
  .forgot-password-form-wrapper {
    padding: 16px;
  }

  .logo-text {
    font-size: 20px;
  }

  .forgot-password-form {
    padding: 12px;
  }

  .form-input {
    height: 42px;
    font-size: 13px;
  }
}
</style>

