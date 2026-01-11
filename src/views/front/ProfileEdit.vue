<template>
  <MainLayout class="profile-edit-layout">
    <div class="profile-edit-container">
      <!-- 返回按钮 -->
      <div class="back-btn-wrapper">
        <el-button
            type="info"
            plain
            @click="goBack"
            class="back-btn"
        >
          <font-awesome-icon :icon="['fas', 'arrow-left']"></font-awesome-icon>
          返回个人主页
        </el-button>
      </div>

      <!-- 主内容区 - 左右分栏 -->
      <div class="profile-edit-content">
        <!-- 左侧导航菜单 -->
        <div class="sidebar-menu">
          <el-menu
              :default-active="activeMenu"
              class="profile-menu"
              router
              unique-opened
          >
            <el-menu-item index="/profile/edit" class="menu-item">
              <template #title>
                <font-awesome-icon :icon="['fas', 'user']"></font-awesome-icon>
                <span>个人资料</span>
              </template>
            </el-menu-item>
            <el-menu-item index="/profile/account" class="menu-item">
              <template #title>
                <font-awesome-icon :icon="['fas', 'cog']"></font-awesome-icon>
                <span>账号设置</span>
              </template>
            </el-menu-item>
          </el-menu>
        </div>

        <!-- 右侧编辑区域 -->
        <div class="edit-main-content">
          <el-card class="edit-content-card" shadow="hover">
            <template #header>
              <h2 class="page-title">基本信息</h2>
            </template>

            <el-form
                :model="profileForm"
                :rules="profileRules"
                ref="profileFormRef"
                label-position="left"
                label-width="100px"
                class="profile-edit-form"
            >
              <!-- 头像上传 -->
              <el-form-item label="头像">
                <div class="avatar-upload-wrapper">
                  <img
                      :src="profileForm.avatar || 'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png'"
                      alt="用户头像"
                      class="avatar-preview"
                  />
                  <div class="avatar-upload-btn" @click="handleAvatarUpload">
                    <font-awesome-icon :icon="['fas', 'camera']"></font-awesome-icon>
                    <span>上传头像</span>
                    <input
                        type="file"
                        ref="avatarFile"
                        accept="image/*"
                        style="display: none;"
                        @change="onAvatarChange"
                    />
                  </div>
                </div>
              </el-form-item>

              <!-- 用户名(只读) -->
              <el-form-item label="用户名">
                <el-input v-model="profileForm.username" readonly/>
              </el-form-item>
              <!-- 昵称 -->
              <el-form-item label="昵称">
                <el-input v-model="profileForm.nickname" placeholder="请输入昵称"/>
              </el-form-item>
              <!-- 性别 -->
              <el-form-item label="性别" prop="gender">
                <el-radio-group v-model="profileForm.gender">
                  <el-radio :label="1">男</el-radio>
                  <el-radio :label="2">女</el-radio>
                  <el-radio :label="0">保密</el-radio>
                </el-radio-group>
              </el-form-item>

              <!-- 邮箱 -->
              <el-form-item label="邮箱" prop="email">
                <el-input v-model="profileForm.email" placeholder="请输入邮箱"/>
              </el-form-item>

              <!-- 手机号 -->
              <el-form-item label="手机号" prop="phone">
                <el-input v-model="profileForm.phone" placeholder="请输入手机号"/>
              </el-form-item>

              <!-- 生日 -->
              <el-form-item label="生日">
                <el-date-picker
                    v-model="profileForm.birthDate"
                    type="date"
                    placeholder="请选择生日"
                    value-format="YYYY-MM-DD"
                    style="width: 100%;"
                />
              </el-form-item>

              <!-- 个人简介-->
              <el-form-item label="个人简介" prop="profile">
                <el-input
                    v-model="profileForm.profile"
                    type="textarea"
                    :rows="3"
                    placeholder="请输入个人简介"
                />
              </el-form-item>

              <!-- 保存按钮 -->
              <el-form-item class="save-btn-item">
                <el-button type="primary" @click="submitForm" class="save-btn">
                  <font-awesome-icon :icon="['fas', 'save']"></font-awesome-icon>
                  保存
                </el-button>
              </el-form-item>
            </el-form>
          </el-card>
        </div>
      </div>
    </div>
  </MainLayout>
</template>

<script setup>
import {ref, reactive, onMounted} from 'vue'
import {useRouter, useRoute} from 'vue-router'
import {ElMessage} from 'element-plus'
import {getCurrentUserInfo, updateUserProfile, updateAvatar} from '../../api/services/front/user.js'
import MainLayout from '../../components/layout/MainLayout.vue'

const router = useRouter()
const route = useRoute()
const profileFormRef = ref(null)
const avatarFile = ref(null)

// 激活的菜单
const activeMenu = ref('/profile/edit')

// 表单数据
const profileForm = reactive({
  username: '',
  nickname: '',
  gender: 0,
  profile: '',
  email: '',
  phone: '',
  avatar: '',
  birthDate: '',
})

// 表单验证规则
const profileRules = reactive({
  // 用户名无需验证, 因为是只读
  email: [
    {type: 'email', message: '请输入正确的邮箱地址', trigger: ['blur', 'change']}
  ],
  phone: [
    {pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: ['blur', 'change']}
  ]
})

// 获取用户信息
const getUserInfo = async () => {
  try {
    const response = await getCurrentUserInfo()
    if (response.code === 200) {
      const userData = response.data
      // 确保avatar是字符串
      if (userData.avatar && typeof userData.avatar === 'object') {
        userData.avatar = userData.avatar.url || ''
      }
      // 更新表单数据
      Object.assign(profileForm, userData)
    } else {
      ElMessage.error('获取用户信息失败')
    }
  } catch (error) {
    ElMessage.error('获取用户信息失败')
  }
}

// 处理头像上传
const handleAvatarUpload = () => {
  avatarFile.value.click()
}

// 头像文件变化处理
const onAvatarChange = async (e) => {
  const file = e.target.files[0]
  if (!file) return

  // 检查文件大小
  if (file.size > 5 * 1024 * 1024) {
    ElMessage.error('图片大小不能超过5MB')
  }

  try {
    const formData = new FormData()
    formData.append('avatar', file)

    const response = await updateAvatar(formData)
    if (response.code === 200) {
      // 更新头像URL
      profileForm.avatar = typeof response.data.avatar === 'object' ? response.data.avatar.url || '' : response.data.avatar
      ElMessage.success('头像更新成功')
    } else {
      ElMessage.error(response.message || '头像更新失败')
    }
  } catch (error) {
    ElMessage.error('头像更新失败')
  } finally {
    // 清空文件选择
    if (avatarFile.value) {
      avatarFile.value.value = ''
    }
  }
}

// 提交表单
const submitForm = async () => {
  if (!profileFormRef.value) return

  try {
    await profileFormRef.value.validate()

    // 创建一个不包含头像字段的表单数据对象, 因为头像是通过单独接口进行更新的
    const formData = {
      username: profileForm.username,
      nickname: profileForm.nickname,
      gender: profileForm.gender,
      profile: profileForm.profile,
      email: profileForm.email,
      phone: profileForm.phone,
      birthDate: profileForm.birthDate
    }

    const response = await updateUserProfile(formData)
    if (response.code === 200) {
      ElMessage.success('个人资料更新成功')
      await router.push('/profile')
    } else {
      ElMessage.error(response.message || '个人资料更新失败')
    }
  } catch (error) {
    ElMessage.error('提交失败, 请稍后重试')
  }
}

// 返回上一页
const goBack = () => {
  router.push('/profile')
}

// 组件挂载时获取用户信息
onMounted(async () => {
  await getUserInfo()
})
</script>

<style scoped>
/* 隐藏左右侧边栏, 只显示中间内容区 */
.profile-edit-layout :deep(.left-sidebar),
.profile-edit-layout :deep(.right-sidebar) {
  display: none !important;
}

/* 调整中间内容区为100%宽度 */
.profile-edit-layout :deep(.main-content) {
  grid-template-columns: 1fr !important;
  gap: 0 !important;
  background-color: #f5f7fa;
}

.profile-edit-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px 40px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  min-height: calc(100vh - 100px);
}

.back-btn-wrapper {
  display: flex;
  justify-content: flex-end;
}

.back-btn {
  border-color: #d9d9d9 !important;
  color: #909399 !important;
  transition: all 0.3s ease !important;
  background-color: transparent !important;
  box-shadow: none !important;
  border-radius: 6px !important;
}

.back-btn:hover {
  border-color: #c0c4cc !important;
  color: #606266 !important;
  background-color: rgba(0, 0, 0, 0.02) !important;
}

.profile-edit-content {
  display: flex;
  gap: 20px;
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

.sidebar-menu {
  width: 240px;
  background-color: #fafafa;
  border-right: 1px solid #ebeef5;
}

.profile-menu {
  border-right: none !important;
  background-color: transparent !important;
  --el-menu-item-color: #606266;
  --el-menu-item-active-color: #667eea;
  --el-menu-item-hover-bg-color: rgba(102, 126, 234, 0.05);
  --el-menu-item-height: 60px;
}

.menu-item {
  font-size: 15px;
  font-weight: 500;
}

.menu-item :deep(.el-menu-item__content) {
  display: flex;
  align-items: center;
  gap: 12px;
}

.menu-item :deep(.el-menu-item__icon) {
  font-size: 16px;
}

.edit-main-content {
  flex: 1;
  padding: 30px;
  overflow: auto;
}

.edit-content-card {
  border: none !important;
  border-radius: 8px !important;
  box-shadow: none !important;
  background-color: transparent !important;
}

.page-title {
  margin: 0;
  font-size: 22px;
  font-weight: 600;
  color: #303133;
}

.profile-edit-form {
  margin-top: 30px;
  background-color: #ffffff;
  padding: 20px;
  border-radius: 8px;
  border: 1px solid #ebeef5;
}

.profile-edit-form :deep(.el-form-item) {
  margin-bottom: 24px;
}

.avatar-upload-wrapper {
  display: flex;
  align-items: center;
  gap: 20px;
}

.avatar-preview {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  object-fit: cover;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid #f0f0f0;
}

.avatar-preview:hover {
  transform: scale(1.02);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.avatar-upload-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 20px;

  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
  color: #606266;
  background-color: #f5f7fa;
  min-width: 120px;
}

.avatar-upload-btn:hover {
  border-color: #667eea;
  color: #667eea;
  background-color: rgba(102, 126, 234, 0.05);
}

.profile-edit-form :deep(.el-form-item__label) {
  font-weight: 500;
  color: #303133;
  font-size: 14px;
  padding: 0 20px 0 0 !important;
  width: 100px !important;
  text-align: left !important;
}

.profile-edit-form :deep(.el-input__wrapper),
.profile-edit-form :deep(.el-textarea__wrapper) {
  border-radius: 6px;
  border-color: #dcdfe6;
  transition: all 0.3s ease;
}

.profile-edit-form :deep(.el-input__wrapper:focus-within),
.profile-edit-form :deep(.el-textarea__wrapper:focus-within) {
  border-color: #667eea;
  box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.2);
}

.profile-edit-form :deep(.el-input .is-disabled .el-input__wrapper) {
  background-color: #f5f7fa;
  border-color: #d9d9d9;
  color: #909399;
  cursor: not-allowed;
}

.save-btn-item {
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid #f0f0f0;
  display: flex;
  justify-content: flex-start;
}

.save-btn {
  background-color: #667eea !important;
  border: none !important;
  color: #ffffff !important;
  transition: all 0.3s ease !important;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.2) !important;
  border-radius: 6px !important;
  padding: 10px 24px !important;
  font-size: 14px !important;
  font-weight: 500 !important;
}

.save-btn:hover {
  background-color: #5c6bc0 !important;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3) !important;
}

.profile-edit-form :deep(.el-radio__inner) {
  border-color: #d9d9d9;
}

.profile-edit-form :deep(.el-radio__input.is-checked .el-radio__inner) {
  background-color: #667eea;
  border-color: #667eea;
}

.profile-edit-form :deep(.el-radio__input.is-checked+.el-radio__label) {
  color: #667eea;
}

@media (max-width: 992px) {
  .profile-edit-container {
    padding: 20px;
  }

  .profile-edit-content {
    flex-direction: column;
  }

  .sidebar-menu {
    width: 100%;
    border-right: none;
    border-bottom: 1px solid #ebeef5;
  }

  .profile-menu {
    display: flex;
    overflow-x: auto;
    white-space: nowrap;
  }

  .menu-item :deep(.el-menu-item) {
    flex: 1;
    min-width: 120px;
  }

  .edit-main-content {
    padding: 20px;
  }
}

@media (max-width: 768px) {
  .profile-edit-container {
    padding: 15px;
  }

  .edit-main-content {
    padding: 15px;
  }

  .profile-edit-form {
    padding: 15px;
  }

  .avatar-upload-wrapper {
    flex-direction: column;
    align-items: flex-start;
  }

  .avatar-preview {
    width: 80px;
    height: 80px;
  }
}
</style>
