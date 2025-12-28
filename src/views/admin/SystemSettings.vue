<template>
  <div class="admin-system-settings">
    <h1 class="admin-page-title">系统设置</h1>

    <!-- 系统设置表单 -->
    <el-card shadow="hover" class="content-card">
      <el-form :model="settingsForm" :rules="formRules" ref="formRef" label-width="150px">
        <!-- 网站信息 -->
        <el-divider content-position="left">网站信息</el-divider>

        <el-form-item label="网站名称" prop="siteName">
          <el-input v-model="settingsForm.siteName" placeholder="请输入网站名称"/>
        </el-form-item>

        <el-form-item label="网站描述" prop="siteDescription">
          <el-input
              v-model="settingsForm.siteDescription"
              type="textarea"
              :rows="3"
              placeholder="请输入网站描述"
          />
        </el-form-item>

        <el-form-item label="网站关键字" prop="siteKeywords">
          <el-input
              v-model="settingsForm.siteKeywords"
              placeholder="请输入网站关键词,用逗号分隔"
          />
        </el-form-item>

        <!-- 通用设置 -->
        <el-divider content-position="left">通用设置</el-divider>

        <el-form-item label="首页文章数量">
          <el-input-number
              v-model="settingsForm.homePageArticleCount"
              :min="5"
              :max="50"
              :step="5"
          />
        </el-form-item>

        <el-form-item label="每页文章数量">
          <el-input-number
              v-model="settingsForm.articlesPerPage"
              :min="5"
              :max="30"
              :step="5"
          />
        </el-form-item>

        <el-form-item label="评论审核">
          <el-switch v-model="settingsForm.commentModeration"/>
        </el-form-item>

        <el-form-item label="允许匿名评论">
          <el-switch v-model="settingsForm.allowAnonymousComments"/>
        </el-form-item>

        <!-- 高级设置 -->
        <el-divider content-position="left">高级设置</el-divider>

        <el-form-item label="API请求限制">
          <el-input-number
              v-model="settingsForm.apiRateLimit"
              :min="100"
              :max="10000"
              :step="100"
          />
          <span style="margin-left: 10px;">小时</span>
        </el-form-item>

        <el-form-item label="缓存过期时间">
          <el-input-number
              v-model="settingsForm.cacheExpiration"
              :min="5"
              :max="1440"
              :step="5"
          />
          <span style="margin-left: 10px;">分钟</span>
        </el-form-item>

        <!-- 保存按钮 -->
        <el-form-item>
          <el-button type="primary" @click="handleSubmit">
            <FontAwesomeIcon name="fa-solid fa-floppy-disk"/>
            保存设置
          </el-button>
          <el-button @click="resetForm">
            <FontAwesomeIcon name="fa-solid fa-rotate-right"/>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import {ref, onMounted} from 'vue'
import {ElMessage} from 'element-plus'
import FontAwesomeIcon from '../../components/FontAwesomeIcon.vue'

// 表单数据
const settingsForm = ref({
  // 网站信息
  siteName: 'Dawn Web博客论坛',
  siteDescription: '一个基于Vue 3和Spring Boot的现代化博客论坛平台',
  siteKeywords: 'Vue 3, Spring Boot, 博客, 论坛',

  // 通用设置
  homePageArticleCount: 10,
  articlesPerPage: 15,
  commentModeration: true,
  allowAnonymousComments: false,

  // 高级设置
  apiRateLimit: 1000,
  cacheExpiration: 30
})

// 表单引用
const formRef = ref(null)

// 表单验证规则
const formRules = ref({
  siteName: [
    {required: true, message: '请输入网站名称', trigger: 'blur'},
    {min: 2, max: 50, message: '网站名称长度应在2到20个字', trigger: 'blur'}
  ],
  siteDescription: [
    {max: 200, message: '网站描述不能超过 200 个字', trigger: 'blur'}
  ]
})

// 保存设置
const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        // 模拟保存，实际项目中应该调用后端API
        ElMessage.success('设置保存成功')
      } catch (error) {

        ElMessage.error('保存设置失败，请稍后重试')
      }
    }
  })
}

// 重置表单
const resetForm = () => {
  if (!formRef.value) return
  formRef.value.resetFields()
}

// 页面加载时初始化数据
onMounted(() => {
})
</script>

<style scoped>
.admin-system-settings {
  width: 100%;
  padding: 0 20px;
}

@media (max-width: 768px) {
  .admin-system-settings {
    padding: 0 10px;
  }
}

.admin-page-title {
  font-size: 24px;
  color: #303133;
  margin-bottom: 20px;
  font-weight: bold;
}

.content-card {
  margin-bottom: 20px;
}

/* 调整表单间距 */
.el-form-item {
  margin-bottom: 25px;
}

.el-divider--content-position-left .el-divider__text {
  font-weight: 600;
  font-size: 16px;
  color: #303133;
}
</style>
