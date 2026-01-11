<template>
  <div class="register-container">
    <div class="register-form-wrapper">
      <!-- 注册标题区域 -->
      <div class="register-header">
        <h1 class="logo-text" @click="goToHome" title="去首页">Dawn&nbsp;<span>Book</span></h1>
        <p class="register-subtitle">创建您的账号</p>
      </div>

      <!-- 注册方式切换选项卡-->
      <div class="register-tabs">
        <div
            class="register-tab"
            :class="{ active: registerMethod === 'username' }"
            @click="registerMethod = 'username'"
        >
          用户名密码注册
        </div>
        <div
            class="register-tab"
            :class="{ active: registerMethod === 'email' }"
            @click="registerMethod = 'email'"
        >
          验证码注册
        </div>
      </div>

      <!-- 注册表单 -->
      <el-form ref="registerFormRef" :model="formData" :rules="rules" class="register-form">
        <!-- 用户名输入框 -->
        <el-form-item v-if="registerMethod === 'username'" prop="username" class="form-item">
          <el-input
              v-model="formData.username"
              placeholder="请输入用户名(3-20个字符)"
              class="form-input"
              auto-complete="username"
          >
            <template #prefix>
              <font-awesome-icon :icon="['fas', 'user']" size="1x"></font-awesome-icon>
            </template>
          </el-input>
        </el-form-item>

        <!-- 邮箱输入-->
        <el-form-item class="form-item"
                      :prop="registerMethod === 'email' ? 'email' : undefined"
                      :rules="registerMethod === 'email' ? rules.email : []"
        >
          <el-input
              v-model="formData.email"
              :placeholder="registerMethod === 'username' ? '请输入邮箱(选填)' : '请输入邮箱或手机号'"
              class="form-input"
              type="email"
              auto-complete="email"
              :title="registerMethod === 'username' ? '邮箱选填, 用于找回密码和接收通知' : '邮箱/手机号必填,用于账号验证'"
          >
            <template #prefix>
              <font-awesome-icon :icon="['fas', 'envelope']" size="1x"></font-awesome-icon>
            </template>
          </el-input>
        </el-form-item>

        <!-- 密码输入框-->
        <el-form-item v-if="registerMethod === 'username'" prop="password" class="form-item">
          <el-input
              v-model="formData.password"
              type="password"
              placeholder="请设置密码, 至少6位字符"
              class="form-input"
              show-password
              auto-complete="new-password"
          >
            <template #prefix>
              <font-awesome-icon :icon="['fas', 'lock']" size="1x"></font-awesome-icon>
            </template>
          </el-input>
        </el-form-item>

        <!-- 确认密码输入框-->
        <el-form-item v-if="registerMethod === 'username'" prop="confirmPassword" class="form-item">
          <el-input
              v-model="formData.confirmPassword"
              type="password"
              placeholder="请再次输入密码"
              class="form-input"
              show-password
              auto-complete="new-password"
              @keyup.enter="handleRegister"
          >
            <template #prefix>
              <font-awesome-icon :icon="['fas', 'check']" size="1x"></font-awesome-icon>
            </template>
          </el-input>
        </el-form-item>

        <!-- 根据注册方式显示不同的验证码 -->
        <el-form-item v-if="registerMethod === 'username'" prop="captcha" class="form-item">
          <div class="captcha-container">
            <el-input
                v-model="formData.captcha"
                placeholder="请输入验证码"
                class="form-input captcha-input"
            />
            <img
                :src="captchaImage"
                @click="refreshCaptcha"
                class="captcha-image"
                alt="验证码"
                title="点击刷新验证码"
            />
          </div>
        </el-form-item>

        <el-form-item v-if="registerMethod === 'email'" prop="emailCaptcha" class="form-item">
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

        <!-- 用户协议 -->
        <el-form-item prop="agreement" class="agreement-item">
          <el-checkbox v-model="formData.agreement" class="agreement-checkbox">
            我已阅读并同意<a href="javascript:void(0)" class="agreement-link" @click="showUserAgreement">《用户协议》</a>和
            <a href="javascript:void(0)" class="agreement-link" @click="showPrivacyPolicy">《隐私政策》</a>
          </el-checkbox>
        </el-form-item>

        <!-- 注册按钮 -->
        <el-button
            type="primary"
            style="width: 100%"
            @click="handleRegister"
            :loading="loading"
            class="register-button"
        >
          立即注册
        </el-button>

        <!-- 登录账号提示 -->
        <div class="register-prompt">
          <span>已有账号?</span>
          <span class="register-link" @click="goToLogin">立即登录</span>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import {ref, unref, reactive, onMounted, watch} from 'vue'
import {useRouter} from 'vue-router'
import {ElMessage} from 'element-plus'

import {authApi} from '../../api/index.js';

const router = useRouter()
const registerFormRef = ref(null)
const loading = ref(false)

// 注册方式：username - 用户名密码注册; email - 邮箱注册
const registerMethod = ref('username');

// 监听注册方式变化, 清除相关错误状态
watch(registerMethod, (newMethod) => {
  // 清除表单的错误状态
  if (registerFormRef.value) {
    registerFormRef.value.clearValidate();
  }

  // 清除特定验证码字符
  if (newMethod === 'username') {
    formData.emailCaptcha = '';
    registerFormRef.value.clearValidate(['email']);
  } else if (newMethod === 'email') {
    formData.captcha = '';
  }
});

// 图片验证码
const captchaId = ref(''); // 用于存储验证码ID, 用于后端验证
const captchaImage = ref(''); // 验证码图片
// 表单数据
const formData = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  emailCaptcha: '', //邮箱验证码
  captcha: '', // 图片验证码
  agreement: false
});

// 邮箱验证码倒计时
const countdown = ref(0);

// 表单验证规则
const rules = {
  username: [
    {required: () => registerMethod.value === 'username', message: '请输入用户名', trigger: 'blur'},
    {min: 3, max: 20, message: '用户名长度应为4-20个字符', trigger: 'blur'},
    {pattern: /^[a-zA-Z0-9_\u4e00-\u9fa5]+$/, message: '用户名只能包含字母、数字、下划线', trigger: 'blur'}
  ],
  email: [
    {required: () => unref(registerMethod) === 'email', message: '请输入邮箱地址', trigger: 'blur'},
    {type: 'email', message: '请输入有效的邮箱地址', trigger: 'blur'}
  ],
  password: [
    {required: () => registerMethod.value === 'username', message: '请设置密码', trigger: 'blur'},
    {min: 6, message: '密码长度不能少于6位', trigger: 'blur'}
  ],
  confirmPassword: [
    {required: () => registerMethod.value === 'username', message: '请确认密码', trigger: 'blur'},
    {
      validator: (_rule, value, callback) => {
        if (registerMethod.value === 'username' && value !== formData.password) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ],
  emailCaptcha: [
    {required: () => registerMethod.value === 'email', message: '请输入邮箱验证码', trigger: 'blur'},
    {len: 6, message: '验证码为6位数字', trigger: 'blur'},
  ],
  captcha: [
    {required: () => registerMethod.value === 'username', message: '请输入验证码', trigger: 'blur'},
    {min: 4, max: 6, message: '验证码不正确', trigger: 'blur'}
  ],
  agreement: [
    {required: true, message: '请阅读并同意用户协议和隐私政策', trigger: 'change'}
  ]
}

// 发送邮箱验证码
const sendEmailCaptcha = async () => {
  // 验证邮箱
  const validateResult = await registerFormRef.value.validateField('email');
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

// 刷新图片验证码
const refreshCaptcha = async () => {
  try {
    // 清除之前的验证码输入
    formData.captcha = '';
    const response = await authApi.getCaptcha();
    if (response.code === 200) {
      captchaId.value = response.data.captchaId;
      captchaImage.value = response.data.captchaImage;
    } else {
      ElMessage.error(response.message || '获取验证码失败, 请重试');
    }
  } catch (error) {
    console.log("error", error)
    ElMessage.error('获取验证码失败, 请重试');
    // 重置验证码ID
    captchaId.value = '';
  }
}

// 跳转到首页
const goToHome = () => {
  router.push('/')
}

// 跳转到登录页面
const goToLogin = () => {
  router.push('/login')
}

// 处理注册
const handleRegister = async () => {
  registerFormRef.value.validate(async (valid) => {
    if (valid) {
      loading.value = true
      // 当邮箱不为空时, 需手动校验输入的邮箱是否合理)
      if (formData.email !== '') {
        const emailVal = formData.email;
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // 邮箱正则表达式
        if (!emailRegex.test(emailVal)) {
          ElMessage.error('请输入有效的邮箱地址!')
          loading.value = false;
          return;
        }
      }

      try {
        // 根据注册方式构建不同的用户数据
        const userData = {
          username: formData.username,
          password: formData.password,
          confirmPassword: formData.confirmPassword,
          email: formData.email,
          authType: registerMethod.value
        };

        // 用户名密码注册方式
        if (registerMethod.value === 'username') {
          userData.captcha = formData.captcha;
          userData.captchaId = captchaId.value;
          userData.captchaCode = formData.captcha;
        } else if (registerMethod.value === 'email') {  // 邮箱注册方式
          userData.username = formData.email;
          userData.emailCaptcha = formData.emailCaptcha;
        }

        const response = await authApi.register(userData);

        if (response.code === 200) {
          // 用户名密码注册成功后跳转到登录页面
          if (registerMethod.value === 'username') {
            ElMessage({message: '注册成功！即将跳转到登录页面...', type: 'success', duration: 2000});
            // 注册成功后跳转到登录页面并传递用户名参数
            setTimeout(() => {
              // 只有在用户名密码注册模式下才有用户名, 验证码注册模式可能没有用户名
              const query = {};
              if (registerMethod.value === 'username' && formData.username) {
                query.username = formData.username;
              }
              router.push({path: '/login', query});
            }, 2000);
          } else if (registerMethod.value === 'email') {
            ElMessage({message: '注册成功！即将跳转到主页...', type: 'success', duration: 2000});
            setTimeout(() => {
              router.push('/index');
            }, 2000);
          }
        } else {
          if (response.message && (response.message.includes('验证码') || response.message.includes('Captcha')) && registerMethod.value === 'username') {
            await refreshCaptcha();
            formData.captcha = '';
          }
          ElMessage.error(response.message || '注册失败, 请稍后重试');
        }
      } catch (error) {
        ElMessage.error(error.message || '网络请求失败, 请检查网络连接或稍后重试');
        await refreshCaptcha();
      } finally {
        loading.value = false;
      }
    } else {
    }
  })
}

// 显示用户协议
const showUserAgreement = () => {
  ElMessage({message: '🤫 悄悄告诉你, 用户协议还在和产品经理“打架”中, 敬请期待！', type: 'info', duration: 3000});
}

// 显示隐私政策
const showPrivacyPolicy = () => {
  ElMessage({message: '🔒 隐私政策正在“梳妆打扮”, 马上就和大家见面啦！', type: 'info', duration: 3000});
}

// 组件挂载时的初始化操作
onMounted(() => {
  // 初始化时获取图片验证码
  refreshCaptcha();
})
</script>

<style scoped>
.register-container {
  display: flex;
  justify-content: center;
  padding: 20px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  margin-top: 30px;
  width: 100%;
}

.register-form-wrapper {
  width: 100%;
  max-width: 350px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 30px;
}

.register-header {
  text-align: center;
  margin-bottom: 24px;
}

.register-tabs {
  display: flex;
  margin-bottom: 20px;
  border-bottom: 1px solid #e2e8f0;
}

.register-tab {
  flex: 1;
  padding: 10px 0;
  text-align: center;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
}

.register-tab.active {
  color: #667eea;
  font-weight: 600;
  border-bottom: 2px solid #667eea;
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

.register-subtitle {
  font-size: 14px;
  color: #4b5563;
  margin: 0;
  font-weight: 400;
}

.register-form {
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

.agreement-item {
  margin: 10px 0 20px 0 !important;
}

.agreement-checkbox {
  font-size: 12px;
  color: #4b5563;
}

.agreement-link {
  color: #667eea;
  text-decoration: none;
  font-weight: 500;
}

.agreement-link:hover {
  text-decoration: underline;
}

.register-button {
  height: 44px;
  font-size: 16px;
  font-weight: 600;
  border-radius: 6px;
  margin-bottom: 20px;
  background: #667eea;
  border: none;
}

.register-button.is-loading {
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
  .register-form-wrapper {
    max-width: 400px;
    padding: 24px;
  }

  .logo-text {
    font-size: 24px;
  }
}

@media (max-width: 400px) {
  .register-container {
    padding: 16px;
  }

  .register-form-wrapper {
    padding: 20px;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }

  .logo-text {
    font-size: 22px;
    margin: 0 0 10px 0;
  }

  .register-subtitle {
    font-size: 13px;
  }

  .register-header {
    margin-bottom: 20px;
  }

  .register-form {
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

  .send-captcha-btn {
    width: 100%;
    height: 42px;
  }

  .form-item {
    margin: 0 0 16px 0 !important;
  }

  .register-button {
    height: 42px;
    margin-bottom: 16px;
  }

  .register-prompt {
    margin-top: 20px;
    font-size: 13px;
  }
}

@media (max-width: 360px) {
  .register-form-wrapper {
    padding: 16px;
  }

  .logo-text {
    font-size: 20px;
  }

  .register-form {
    padding: 12px;
  }

  .form-input {
    height: 42px;
    font-size: 13px;
  }
}
</style>
