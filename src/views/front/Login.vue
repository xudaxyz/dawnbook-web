<template>
  <div class="login-container">
    <div class="login-form-wrapper">
      <!-- 登录标题区域 -->
      <div class="login-header">
        <h1 class="logo-text" @click="goToHome" title="去首页">Dawn&nbsp;<span>Book</span></h1>
        <p class="login-subtitle">欢迎登录您的账号!</p>
      </div>

      <!-- 登录方式切换 -->
      <div class="login-tabs">
        <div
            :class="['login-tab', { active: loginMethod === 'password' }]"
            @click="loginMethod = 'password'"
        >
          用户名/邮箱登录
        </div>
        <div
            :class="['login-tab', { active: loginMethod === 'email' }]"
            @click="loginMethod = 'email'"
        >
          验证码登录
        </div>
      </div>

      <!-- 登录表单 -->
      <el-form ref="loginFormRef" :model="formData" :rules="loginMethod === 'password' ? passwordRules : emailRules"
               class="login-form">
        <el-form-item v-if="loginMethod === 'password'" prop="username" class="form-item">
          <el-input
              v-model="formData.username"
              placeholder="请输入用户名或邮箱"
              class="form-input"
          >
            <template #prefix>
              <font-awesome-icon :icon="['fas', 'user']" size="1x"></font-awesome-icon>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item v-if="loginMethod === 'email'" prop="email" class="form-item">
          <el-input
              v-model="formData.email"
              placeholder="请输入手机号或邮箱"
              class="form-input"
          >
            <template #prefix>
              <font-awesome-icon :icon="['fas', 'envelope']" size="1x"></font-awesome-icon>
            </template>
          </el-input>
        </el-form-item>

        <el-form-item v-if="loginMethod === 'password'" prop="password" class="form-item">
          <el-input
              v-model="formData.password"
              type="password"
              placeholder="请输入密码"
              class="form-input"
              show-password
          >
            <template #prefix>
              <font-awesome-icon :icon="['fas', 'lock']" size="1x"></font-awesome-icon>
            </template>
          </el-input>
        </el-form-item>

        <!-- 系统验证码输入框 (密码登录) -->
        <el-form-item v-if="loginMethod === 'password'" prop="captcha" class="form-item">
          <div class="captcha-container">
            <el-input
                v-model="formData.captcha"
                placeholder="请输入验证码"
                class="form-input captcha-input"
            />
            <img
                :src="captchaImage"
                @click="refreshCaptcha"
                title="点击刷新验证码"
                class="captcha-image"
                alt="验证码"
            />
          </div>
        </el-form-item>

        <!-- 邮箱验证码输入框(验证码登录) -->
        <el-form-item v-if="loginMethod === 'email'" prop="emailCaptcha" class="form-item">
          <div class="captcha-container">
            <el-input
                v-model="formData.emailCaptcha"
                placeholder="请输入验证码"
                class="form-input captcha-input"
            />
            <el-button
                :disabled="countdown > 0"
                @click="sendEmailCaptcha"
                class="send-captcha-btn"
                type="primary"
                plain
            >
              {{ countdown > 0 ? `${countdown}秒后重发` : '发送验证码' }}
            </el-button>
          </div>
        </el-form-item>

        <!-- 记住我和忘记密码 -->
        <div class="form-actions">
          <el-checkbox v-model="formData.remember" class="remember-checkbox">
            记住登录状态
          </el-checkbox>
          <span class="forgot-password" @click="handleForgotPassword">忘记密码?</span>
        </div>

        <!-- 登录按钮 -->
        <el-button
            type="primary"
            style="width: 100%"
            @click="handleLogin"
            :loading="loading"
            class="login-button"
        >
          登录
        </el-button>

        <!-- 注册账号提示 -->
        <div class="register-prompt">
          <span>还没有账号？</span>
          <span class="register-link" @click="goToRegister">立即注册</span>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import {ref, reactive, onMounted} from 'vue'
import {useRouter, useRoute} from 'vue-router'
import {ElMessage} from 'element-plus'

import {authApi} from '../../api/index.js';
import { useAuthStore } from '../../stores/auth';

const router = useRouter()
const route = useRoute()
const loginFormRef = ref(null)
const loading = ref(false)
const captchaImage = ref('')
const captchaId = ref('') // 用于存储验证码ID, 用于后端验证
const authStore = useAuthStore()

// 登录方式 (password: 用户名/邮箱+密码, email: 邮箱+验证码
const loginMethod = ref('password')

// 表单数据
const formData = reactive({
  username: '', // 可以是用户名或邮箱
  password: '',
  captcha: '',
  remember: false,
  email: '', // 邮箱验证码登录时使用
  emailCaptcha: '' // 邮箱验证码
})

// 邮箱验证码倒计时
const countdown = ref(0);


// 使用用户名密码登录时验证规则
const passwordRules = {
  username: [
    {required: true, message: '请输入用户名或邮箱', trigger: 'blur'},
    // 使用自定义验证器支持用户名或邮箱格式
    {
      validator: (_rule, value, callback) => {
        // 邮箱正则表达式
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        // 用户名规则：3-20个字母 包含字母、数字、下划线
        const usernameRegex = /^[a-zA-Z0-9_\u4e00-\u9fa5]{3,20}$/;

        // 如果符合邮箱格式或用户名格式, 验证通过
        if (emailRegex.test(value) || usernameRegex.test(value)) {
          callback();
        } else {
          callback(new Error('请输入有效的用户名或邮箱地址'));
        }
      },
      trigger: 'blur'
    }
  ],
  password: [
    {required: true, message: '请输入密码', trigger: 'blur'},
    {min: 6, message: '密码长度不能少于6位', trigger: 'blur'}
  ],
  captcha: [
    {required: true, message: '请输入验证码', trigger: 'blur'},
    {len: 4, message: '验证码为4位', trigger: 'blur'}
  ]
}

// 邮箱验证码登录验证规则
const emailRules = {
  email: [
    {required: true, message: '请输入邮箱', trigger: 'blur'},
    {type: 'email', message: '请输入有效的邮箱地址', trigger: 'blur'}
  ],
  emailCaptcha: [
    {required: true, message: '请输入邮箱验证码', trigger: 'blur'},
    {len: 6, message: '验证码为6位数字', trigger: 'blur'},
    {pattern: /^\d{6}$/, message: '请输入6位数字验证码', trigger: 'blur'}
  ]
}

// 刷新验证码
const refreshCaptcha = async () => {
  try {
    // 清除之前的验证码输入
    formData.captcha = '';
    const response = await authApi.getCaptcha();
    if (response.code === 200) {
      captchaId.value = response.data.captchaId;
      captchaImage.value = response.data.captchaImage;
    } else {
      ElMessage.error(response.message || '获取验证码失败,请重试');
    }
  } catch (error) {
    console.log("error", error)
    ElMessage.error('获取验证码失败,请重试');
    // 重置验证码ID
    captchaId.value = '';
  }
}

// 跳转到首页
const goToHome = () => {
  router.push('/')
}

// 跳转到注册页面
const goToRegister = () => {
  router.push('/register')
}

// 处理忘记密码
const handleForgotPassword = () => {
  router.push('/forgot-password')
}

// 发送邮箱验证码
const sendEmailCaptcha = async () => {
  // 验证邮箱
  const validateResult = await loginFormRef.value.validateField('email');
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

// 处理登录
const handleLogin = async () => {
  loginFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      try {
        let loginData, response;

        if (loginMethod.value === 'password') {
          // 密码登录
          loginData = {
            username: formData.username, // 可以是用户名或邮箱
            password: formData.password,
            captchaId: captchaId.value,
            captchaCode: formData.captcha
          };
          response = await authApi.userLogin(loginData);
        } else {
          // 邮箱验证码登录
          loginData = {
            email: formData.email,
            captchaCode: formData.emailCaptcha
          };
          // 调用邮箱验证码登录API
          response = await authApi.loginByEmailCaptcha(loginData);
        }
        if (response.code !== 200) {
          ElMessage.error(response.message);
          return
        }
        // 保存token和用户信息到本地存储
        const accessToken = response.data?.accessToken;
        const refreshToken = response.data?.refreshToken;
        const userInfo = response.data?.user || {};

        if (accessToken && refreshToken) {
          // 使用authStore的login函数, 根据是否记住登录状态选择refreshToken的存储位置
          authStore.login(accessToken, refreshToken, userInfo, formData.remember);
        }

        loading.value = false;
        // 登录成功后跳转到首页
        await router.push('/');
        ElMessage.success('登录成功');
      } catch (error) {
        loading.value = false;
        console.log(error);
        ElMessage.error(error.message || '登录失败, 请重试');
      }
    } else {
      ElMessage.error('请填写正确的登录信息')
    }
  })
}

// 组件挂载时生成验证码, 并检查路由参数中是否有用户名
onMounted(() => {
  refreshCaptcha()
  // 如果路由参数中包含用户名, 则自动填充到输入框中
  if (route.query.username) {
    formData.username = route.query.username
  }
})
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  padding: 20px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  margin-top: 60px;
  width: 100%;
}

.login-form-wrapper {
  width: 100%;
  max-width: 350px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 30px;
}

.login-header {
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

.login-subtitle {
  font-size: 14px;
  color: #4b5563;
  margin: 0;
  font-weight: 400;
}

/* 登录方式切换 */
.login-tabs {
  display: flex;
  margin-bottom: 20px;
  border-bottom: 1px solid #e2e8f0;
}

.login-tab {
  flex: 1;
  padding: 10px 0;
  text-align: center;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
}

.login-tab.active {
  color: #667eea;
  font-weight: 600;
  border-bottom: 2px solid #667eea;
}

.login-form {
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

.captcha-image {
  width: 150px;
  height: 44px;
  background: #667eea;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 18px;
  font-weight: bold;
  letter-spacing: 3px;
  cursor: pointer;
  user-select: none;
}

/* 发送验证码按钮 */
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

.captcha-image:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4);
}

.form-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 20px 0;
}

.remember-checkbox {
  font-size: 14px;
  color: #4b5563;
}

.forgot-password {
  font-size: 14px;
  cursor: pointer;
  color: #667eea;
  font-weight: 500;
}

.login-button {
  height: 44px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 6px;
  margin-bottom: 20px;
  background: #667eea;
  border: none;
}

.login-button.is-loading {
  background: #4a5568;
}

.register-prompt {
  text-align: center;
  font-size: 14px;
  color: #4b5563;
  margin-top: 16px;
}

.register-link {
  color: #667eea;
  font-weight: 600;
  cursor: pointer;
  margin-left: 4px;
}


@media (max-width: 768px) {
  .login-form-wrapper {
    max-width: 350px;
    padding: 24px;
  }

  .logo-text {
    font-size: 24px;
  }
}

@media (max-width: 400px) {
  .login-container {
    padding: 16px;
  }

  .login-form-wrapper {
    padding: 20px;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }

  .logo-text {
    font-size: 22px;
    margin: 0 0 10px 0;
  }

  .login-subtitle {
    font-size: 13px;
  }

  .login-header {
    margin-bottom: 20px;
  }

  .login-form {
    padding: 16px;
  }

  .captcha-container {
    flex-direction: column;
    gap: 12px;
  }

  .captcha-image {
    width: 100%;
    height: 42px;
  }

  .form-actions {
    flex-direction: column;
    gap: 12px;
    align-items: flex-start;
    margin: 16px 0;
  }

  .form-item {
    margin: 0 0 16px 0 !important;
  }

  .login-button {
    height: 42px;
    margin-bottom: 16px;
  }

  .register-prompt {
    margin-top: 20px;
    font-size: 13px;
  }
}

@media (max-width: 360px) {
  .login-form-wrapper {
    padding: 16px;
  }

  .logo-text {
    font-size: 20px;
  }

  .login-form {
    padding: 12px;
  }

  .form-input {
    height: 42px;
    font-size: 13px;
  }
}
</style>
