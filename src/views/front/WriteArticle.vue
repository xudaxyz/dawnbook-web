<template>
  <div class="write-article-page">
    <!-- 顶部Header区域 -->
    <header class="article-header">
      <div class="header-content">
        <!-- 左侧Logo -->
        <div class="header-left">
          <router-link to="/index" class="site-logo">
            <h1 class="page-title">Dawn-Book</h1>
          </router-link>
          <span class="header-divider">/</span>
          <span class="header-path">{{ isEditMode ? '修改文章' : '写文章' }}</span>
        </div>

        <!-- 右侧功能按钮 -->
        <div class="header-right">
          <el-button class="action-btn cancel-btn" @click="handleCancel">取消</el-button>
          <el-button class="action-btn draft-btn" type="warning" @click="saveDraft">保存草稿</el-button>
          <el-button class="action-btn publish-btn" type="primary" @click="publishArticle">发布</el-button>
        </div>
      </div>
    </header>

    <!-- 正文内容区域 -->
    <main class="article-main">
      <div class="article-container">
        <!-- 第一部分: 标题输入框-->
        <div class="title-section">
          <input
              v-model="article.title"
              type="text"
              class="title-input"
              placeholder="请输入文章标题"
              maxlength="100"
          />
          <div class="title-underline"></div>
          <div class="title-counter">{{ article.title.length }}/100</div>
        </div>

        <!-- 第二部分: 分类与标签选择区域-->
        <div class="category-tag-section">
          <div class="category-wrapper">
            <!-- 左侧分类选择 -->
            <div class="category-section">
              <div class="section-label">分类</div>
              <el-select
                  v-model="article.categoryId"
                  placeholder="选择分类"
                  class="category-select"
              >
                <el-option
                    v-for="category in categories"
                    :key="category.id"
                    :label="category.name"
                    :value="category.id"
                />
              </el-select>
            </div>

            <!-- 右侧标签选择 -->
            <div class="tags-section">
              <div class="section-label">标签</div>
              <el-select
                  ref="tagSelectRef"
                  v-model="article.tagIds"
                  multiple
                  filterable
                  allow-create
                  default-first-option
                  placeholder="添加或选择标签"
                  class="tags-select"
                  @change="handleTagChange"
              >
                <el-option
                    v-for="tag in availableTags"
                    :key="tag.value"
                    :label="tag.label"
                    :value="tag.value"
                />
              </el-select>
              <div class="tags-preview">
                <el-tag
                    v-for="tag in selectedTags"
                    :key="tag.value"
                    class="tag-item"
                    closable
                    @close="removeTag(tag.value)"
                >
                  {{ tag.label }}
                </el-tag>
              </div>
            </div>
          </div>
        </div>

        <!-- 第三部分: 文章内容编辑区域-->
        <div class="editor-section">
          <div class="section-header">
            <div class="section-label">内容</div>
            <div class="editor-actions">
              <el-tooltip content="帮助" placement="top">
                <el-button class="editor-action-btn" text @click="showHelp = true">
                  <font-awesome-icon :icon="['fas', 'question-circle']"/>
                </el-button>
              </el-tooltip>
              <el-tooltip content="全屏" placement="top">
                <el-button class="editor-action-btn" text @click="toggleFullscreen">
                  <font-awesome-icon :icon="['fas', 'expand']"/>
                </el-button>
              </el-tooltip>
            </div>
          </div>
          <vditor-editor
              v-model="article.content"
              ref="vditorEditorRef"
              :mode="editorMode"
              :height="500"
              :placeholder="'开始撰写你的文章...'"
              @ready="handleEditorReady"
          ></vditor-editor>
        </div>

        <!-- 第四部分: 附加信息区域 -->
        <div class="additional-section">
          <div class="section-header">
            <div class="section-label">附加信息</div>
            <el-switch
                v-model="showAdditionalInfo"
                active-text="展开"
                inactive-text="折叠"
                size="small"
            />
          </div>
          <transition>
            <div v-show="showAdditionalInfo" class="additional-content">
              <!-- 文章简介-->
              <div class="additional-item">
                <div class="item-label">文章简介</div>
                <el-input
                    v-model="article.summary"
                    type="textarea"
                    :rows="3"
                    placeholder="请输入文章简介, 用于文章列表和分享展示"
                    maxlength="300"
                    show-word-limit
                    class="summary-input"
                />
              </div>

              <!-- 封面图片和发布设置的水平容器 -->
              <div class="cover-and-settings-container">
                <!-- 封面图片上传 -->
                <div class="additional-item cover-section">
                  <div class="item-label">封面图片</div>
                  <div class="cover-upload">
                    <div class="cover-preview" v-if="coverPreviewUrl">
                      <img :src="coverPreviewUrl" alt="封面预览" class="cover-image"/>
                      <div class="cover-actions">
                        <el-button class="cover-action-btn" size="small" @click="removeCoverImg"
                                   :loading="uploadStatus === 'uploading'">
                          <font-awesome-icon :icon="['fas', 'trash']"/>
                        </el-button>
                      </div>
                      <div v-if="uploadStatus === 'uploading'" class="cover-progress">
                        <el-progress :percentage="uploadProgress" :format="() => ''" :stroke-width="2"/>
                      </div>
                    </div>
                    <el-upload
                        v-else
                        class="cover-uploader"
                        action="#"
                        :show-file-list="false"
                        :before-upload="handleCoverImgUpload"
                        accept="image/*"
                        :disabled="uploadStatus === 'uploading'"
                    >
                      <div v-if="uploadStatus === 'uploading'" class="uploading-state">
                        <el-icon class="is-loading">
                          <font-awesome-icon :icon="['fas', 'spinner']" spin/>
                        </el-icon>
                        <div class="uploading-text">上传中...</div>
                        <el-progress :percentage="uploadProgress" :stroke-width="2"/>
                      </div>
                      <div v-else class="upload-placeholder">
                        <font-awesome-icon :icon="['fas', 'plus']" class="cover-upload-icon"/>
                        <div class="cover-upload-text">点击上传封面</div>
                        <div class="cover-upload-hint">建议尺寸: 1200 x 630px</div>
                        <div class="cover-upload-tip">支持 JPG、PNG、WEBP 格式，最大 10MB</div>
                      </div>
                    </el-upload>
                  </div>
                </div>

                <!-- 单选框选项 -->
                <div class="additional-item settings-section">
                  <div class="item-label">发布设置</div>
                  <div class="options-row">
                    <div class="option-item">
                      <div class="option-label">文章来源:</div>
                      <el-radio-group v-model="article.original" class="option-radios">
                        <el-radio :label="1">原创</el-radio>
                        <el-radio :label="0">转载</el-radio>
                      </el-radio-group>
                    </div>
                    <div class="option-item">
                      <div class="option-label">是否公开:</div>
                      <el-radio-group v-model="article.visible" class="option-radios">
                        <el-radio :label="1">公开</el-radio>
                        <el-radio :label="0">私密</el-radio>
                      </el-radio-group>
                    </div>
                    <div class="option-item">
                      <div class="option-label">是否置顶:</div>
                      <el-radio-group v-model="article.top" class="option-radios">
                        <el-radio :label="1">置顶</el-radio>
                        <el-radio :label="0">不置顶</el-radio>
                      </el-radio-group>
                    </div>
                    <div class="option-item">
                      <div class="option-label">是否允许转发:</div>
                      <el-radio-group v-model="article.allowForward" class="option-radios">
                        <el-radio :label="1">允许</el-radio>
                        <el-radio :label="0">禁止</el-radio>
                      </el-radio-group>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </transition>
        </div>
      </div>
    </main>

    <!-- 帮助对话框-->
    <el-dialog
        v-model="showHelp"
        title="Markdown编辑帮助"
        width="600px"
        center
    >
      <div class="help-content">
        <h3>常用语法</h3>
        <ul>
          <li><strong>标题:</strong> # 一级标题 ## 二级标题 ### 三级标题</li>
          <li><strong>加粗:</strong> **加粗文本**</li>
          <li><strong>斜体:</strong> *斜体文本*</li>
          <li><strong>链接:</strong> [链接文本](URL)</li>
          <li><strong>图片:</strong> ![图片描述](图片URL)</li>
          <li><strong>列表:</strong> - 列表 -</li>
          <li><strong>代码:</strong> ```语言 代码 ```</li>
          <li><strong>引用:</strong> > 引用文本</li>
        </ul>
        <p>工具栏提供常用格式化按钮, 鼠标悬停可查看功能说明</p>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showHelp = false">关闭</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import {ref, reactive, onMounted, onUnmounted, nextTick, computed, watch} from 'vue'
import {useRouter, useRoute} from 'vue-router'
import {ElMessageBox, ElMessage} from "element-plus";
// 导入自定义Vditor编辑器组件
import VditorEditor from '../../components/editor/VditorEditor.vue';
import {articleApi, categoryApi, tagApi, fileApi} from '@/api/index.js';
import {useAuthStore} from '@/stores/auth.js';

// 路由
const router = useRouter()
const route = useRoute()

// 判断是否为编辑模式
const isEditMode = computed(() => !!route.query.id)

// 使用登录状态管理composable
const authStore = useAuthStore()

// 文章数据
const article = reactive({
  title: '',
  categoryId: null,
  tagIds: [],
  content: '',
  summary: '',
  coverImage: '',
  articleStatus: 1, // 0-DRAFT:草稿, 1-PUBLISHED:已发布 2-OFFLINE:已下架
  original: 1, // 是否原创(0:否 1:是)
  visible: 1, // 可见性(0:私有, 1:公开)
  top: 0, // 是否置顶(0:不置顶 1:置顶)
  allowForward: 1, // 是否允许转发(0:不允许 1:允许)
  publishTime: null // 发布时间
})

// 保存原始文件对象, 用于后续上传
const coverFile = ref(null)
// 保存本地预览URL
const coverPreviewUrl = ref('')
// 上传进度
const uploadProgress = ref(0)
// 上传状态: idle, uploading, success, error
const uploadStatus = ref('idle')
// 保存旧的封面图URL，用于替换时删除
const oldCoverImageUrl = ref('')

// 控制组件卸载时是否保存草稿的标志位
const shouldSaveDraftOnUnmount = ref(true)

// 分类列表
const categories = ref([])

// 可用标签列表
const availableTags = ref([])

const selectedTags = computed(() => {
  return article.tagIds.map(tagId => {
    // 查找标签在availableTags中的位置
    const tag = availableTags.value.find(tag => tag.value === tagId)
    if (tag) {
      return tag
    } else {
      // 自定义标签, 直接使用tagId作为标签名称
      // 注意：el-select在allow-create模式下, 创建的新标签value就是标签名称
      return {
        label: tagId,
        value: tagId
      }
    }
  })
})

// 编辑器组件引用
const vditorEditorRef = ref(null)
// 编辑器实例
let vditorInstance = null
const showHelp = ref(false)
// 从localStorage读取附加信息区域的状态 默认折叠
const showAdditionalInfo = ref(JSON.parse(localStorage.getItem('writeArticle-showAdditionalInfo') || 'false'))
const editorMode = ref('wysiwyg')
// 标签选择器ref, 用于清空输入框
const tagSelectRef = ref(null)

watch(showAdditionalInfo, (newValue) => {
  localStorage.setItem('writeArticle-showAdditionalInfo', JSON.stringify(newValue))
})

// 编辑器就绪事件处理
const handleEditorReady = (instance) => {
  vditorInstance = instance

  // 如果是编辑模式且article.content已经有值(从服务器加载的), 则优先使用该模式
  if (isEditMode.value && article.content) {
    instance.setValue(article.content)
  } else {
    // 新建文章时不加载之前的草稿内容
    instance.setValue('')
    article.content = ''
  }
}

// 移除标签
const removeTag = (tag) => {
  const index = article.tagIds.indexOf(tag)
  if (index !== -1) {
    article.tagIds.splice(index, 1)
  }
}

// 处理标签变化事件, 清空输入框内容
const handleTagChange = () => {
  // 标签变化后, 清空输入框内容
  // 注意：el-select的allow-create模式下, 创建标签后输入框会自动清除
  // 但为了确保输入框内容不残留, 这里添加一个额外的处理
  nextTick(() => {
    if (tagSelectRef.value) {
      // 清空输入内容
      const inputElement = tagSelectRef.value.$el.querySelector('.el-select__input')
      if (inputElement) {
        inputElement.value = ''
      }
    }
  })
}

// 封面图片上传 - 即时上传到服务器
const handleCoverImgUpload = async (file) => {
  try {
    // 保存原始文件对象
    coverFile.value = file
    // 生成本地预览URL
    const reader = new FileReader()
    reader.onload = (e) => {
      coverPreviewUrl.value = e.target.result
    }
    reader.readAsDataURL(file)

    // 保存旧的封面图URL，用于后续删除
    oldCoverImageUrl.value = article.coverImage

    // 开始上传
    uploadStatus.value = 'uploading'
    uploadProgress.value = 0

    // 上传文件到服务器
    const uploadResponse = await fileApi.uploadFile(file, (progress) => {
      uploadProgress.value = Math.round(progress * 100)
    })

    if (uploadResponse.code === 200) {
      // 上传成功
      article.coverImage = uploadResponse.data
      uploadStatus.value = 'success'

      // 如果有旧的封面图，删除它
      if (oldCoverImageUrl.value) {
        try {
          await fileApi.deleteFile(oldCoverImageUrl.value)
        } catch (error) {
          // 删除旧图片失败不影响新图片上传
        }
      }
    } else {
      // 上传失败
      uploadStatus.value = 'error'
      ElMessage.error('封面图片上传失败: ' + (uploadResponse.message || '未知错误'))
    }
  } catch (error) {
    uploadStatus.value = 'error'
    ElMessage.error('封面图片上传失败: ' + error.message)
  }
  return false // 阻止默认上传行为
}

// 移除封面
const removeCoverImg = async () => {
  // 如果有封面图URL, 删除服务器上的文件
  if (article.coverImage) {
    try {
      console.log("article.coverImage", article.coverImage)
      const result = await fileApi.deleteFile(article.coverImage)
      if (result.code === 200) {
        article.coverImage = result.data
      }
    } catch (error) {
      // 删除失败不影响前端操作
    }
  }

  // 重置前端状态
  article.coverImage = null
  coverFile.value = null
  coverPreviewUrl.value = ''
  uploadStatus.value = 'idle'
  uploadProgress.value = 0
  oldCoverImageUrl.value = ''
}

// 导航到首页
const goToHome = () => {
  router.push('/')
}

// 取消编辑
const handleCancel = () => {
  // 检查是否有内容需要保存
  const hasContent = article.title.trim() || article.content.trim() || article.summary.trim() || article.coverImage

  if (!hasContent) {
    // 没有内容, 直接离开
    shouldSaveDraftOnUnmount.value = false
    localStorage.removeItem('article-draft-content')
    localStorage.removeItem('article-draft')
    goToHome()
    return
  }

  // 有内容, 显示确认提示
  ElMessageBox.confirm(
      '您有未保存的内容, 确定要离开吗？',
      '确认离开',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
  ).then(() => {
    shouldSaveDraftOnUnmount.value = false
    localStorage.removeItem('article-draft-content')
    localStorage.removeItem('article-draft')
    goToHome()
  }).catch(() => {
    // 用户取消
  })
}

// 加载文章数据(编辑模式)
const loadArticleData = async (id) => {
  try {
    const result = await articleApi.getArticleDetail(id)
    if (result.code === 200) {
      const articleData = result.data

      // 先清空localStorage中的草稿内容, 避免覆盖编辑内容
      localStorage.removeItem('article-draft-content')

      let categoryId = articleData.categoryId || articleData.category?.id || null
      if (categoryId !== null) {
        categoryId = Number(categoryId)
      }
      let tagIds = []
      if (articleData.tagList && Array.isArray(articleData.tagList)) {
        tagIds = articleData.tagList.map(tag => tag.id ? Number(tag.id) : tag)
      } else if (articleData.tagIds && Array.isArray(articleData.tagIds)) {
        tagIds = articleData.tagIds.map(tagId => Number(tagId))
      }

      Object.assign(article, {
        title: articleData.title || '',
        content: articleData.content || '',
        categoryId: categoryId,
        tagIds: tagIds,
        summary: articleData.summary || '',
        coverImage: articleData.coverImage && articleData.coverImage !== 'null' ? articleData.coverImage : null,
        status: articleData.status || 0,
        original: articleData.original !== undefined ? Number(articleData.original) : 1,
        visible: articleData.visible !== undefined ? Number(articleData.visible) : 1,
        top: articleData.top !== undefined ? Number(articleData.top) : 0,
        allowForward: articleData.allowForward !== undefined ? Number(articleData.allowForward) : 1,
        publishTime: articleData.publishTime || null
      })

      // 如果有封面图，设置预览URL
      if (article.coverImage) {
        coverPreviewUrl.value = article.coverImage
      }

      if (vditorInstance && articleData.content) {
        vditorInstance.setValue(articleData.content)

      } else {
        article.content = articleData.content

      }
    } else {
      ElMessage.error(result.message || '加载文章数据失败')
    }
  } catch (error) {
    ElMessage.error('加载文章数据失败, 请刷新页面重试')
  }
}

// 保存草稿
const saveDraft = () => {
  // 从编辑器获取最新内容
  if (vditorInstance) {
    article.content = vditorInstance.getValue()
  }

  article.articleStatus = 0 // 设置文章状态为草稿

  // 保存到localStorage
  localStorage.setItem('article-draft', JSON.stringify(article))
  localStorage.setItem('article-draft-content', article.content)

  // 显示成功消息
  if (isEditMode.value) {
    ElMessage.success('文章草稿已保存')
  } else {
    ElMessage.success('草稿保存成功')
  }

}

const publishArticle = async () => {
  if (!authStore.ensureLoggedIn()) {
    return
  }

  if (vditorInstance) {
    article.content = vditorInstance.getValue()
  }

  if (!article.title.trim()) {
    ElMessage.warning('请输入文章标题')
    return
  }

  if (!article.content.trim()) {
    ElMessage.warning('请输入文章内容')
    return
  }

  article.articleStatus = 1 // 设置文章状态为已发布
  try {
    // 检查是否需要上传封面图
    // 只有当有封面文件但还没有上传成功时才需要上传
    if (coverFile.value && !article.coverImage) {
      // 上传图片到服务器
      try {
        const uploadResponse = await fileApi.uploadFile(coverFile.value)

        if (uploadResponse.code === 200) {
          article.coverImage = uploadResponse.data
        } else {
          ElMessage.error('封面图片上传失败: ' + (uploadResponse.message || '未知错误'))
          return
        }
      } catch (error) {
        ElMessage.error('封面图片上传失败: ' + error.message)
        return
      }
    }

    // 获取文章ID
    const articleId = route.query.id
    article.id = articleId
    let response

    const tagsToSend = article.tagIds || []

    const tagList = []

    for (const tagId of tagsToSend) {
      // 查找标签在availableTags中的位置
      const tagIndex = availableTags.value.findIndex(tag => tag.value === tagId)
      if (tagIndex >= 0) {
        // 已有标签包含id和name
        const tag = availableTags.value[tagIndex]
        tagList.push({
          id: tag.value,
          name: tag.label
        })
      } else {
        tagList.push({
          id: null,
          name: tagId
        })
      }
    }
    article.tagList = tagList

    const articleData = {
      id: article.id,
      title: article.title,
      content: article.content,
      summary: article.summary,
      coverImage: article.coverImage === 'null' ? null : article.coverImage,
      categoryId: article.categoryId,
      articleStatus: article.articleStatus,
      original: article.original,
      visible: article.visible,
      top: article.top,
      allowForward: article.allowForward,
      publishTime: article.publishTime,
      tagList: article.tagList
    }
    console.log("send data", articleData)
    console.log("coverImage type:", typeof article.coverImage)
    console.log("coverImage value:", article.coverImage)
    console.log("coverImage is null:", article.coverImage === null)
    console.log("coverImage is 'null':", article.coverImage === 'null')
    if (articleId) {
      // 更新现有文章
      response = await articleApi.updateArticle(articleId, articleData)
    } else {
      // 创建新文章

      response = await articleApi.createArticle(articleData)
    }

    if (response.code !== 200) {
      ElMessage.error(response.message)
      return
    }

    // 显示成功消息
    if (articleId) {
      ElMessage.success('文章更新成功')
    } else {
      ElMessage.success('文章发布成功')
    }

    shouldSaveDraftOnUnmount.value = false
    // 清除草稿缓存
    localStorage.removeItem('article-draft-content')
    localStorage.removeItem('article-draft')

    goToHome()
  } catch (error) {
    ElMessage.error(error.message || '服务器异常 请重试')
  }
}

// 切换全屏
const toggleFullscreen = () => {
  if (vditorInstance) {
    vditorInstance.toggleFullscreen()
  }
}

// 生命周期
onMounted(async () => {
  await authStore.checkLoginStatus()
  if (!authStore.isLoggedIn) {
    ElMessage.warning('请先登录后再写文章')
    await router.push({path: '/login', query: {redirect: '/write-article'}})
    return
  }

  try {
    const [categoriesData, tagsData] = await Promise.all([
      categoryApi.getAllCategories(),
      tagApi.getAllTags()
    ])
    if (categoriesData.code !== 200) {
      ElMessage.error(categoriesData.message || '获取分类列表失败, 请刷新页面重试')
      return
    }
    if (tagsData.code !== 200) {
      ElMessage.error(tagsData.message || '获取标签列表失败, 请刷新页面重试')
      return
    }

    categories.value = categoriesData.data.map(category => ({
      ...category,
      id: Number(category.id)
    }))
    availableTags.value = tagsData.data.map(tag => ({
      name: Number(tag.id),
      value: Number(tag.id),
      label: tag.name
    }))
  } catch (error) {
    ElMessage.error('获取分类和标签列表失败, 请刷新页面重试')
    return
  }

  // 检查是否有文章ID参数(编辑模式)
  const articleId = route.query.id
  if (articleId) {
    await loadArticleData(articleId)
  } else {
    // 新建文章: 初始化空的article数据
    Object.assign(article, {
      title: '',
      categoryId: null,
      tagIds: [],
      content: '',
      summary: '',
      coverImage: '',
      articleStatus: 1,
      original: 1,
      visible: 1,
      top: 1,
      allowForward: 1,
      publishTime: null
    })
  }

  // 编辑器由组件自动初始化, 无需手动调用
})

onUnmounted(() => {
  if (shouldSaveDraftOnUnmount.value && vditorInstance) {
    // 保存草稿
    article.content = vditorInstance.getValue()
    localStorage.setItem('article-draft-content', article.content)
    localStorage.setItem('article-draft', JSON.stringify(article))
  }
  // 编辑器组件会自动处理销毁, 无需手动调用
})
</script>

<style scoped>
.write-article-page {
  height: 100%;
  background-color: #f8fafc;
  display: flex;
  flex-direction: column;
}

.article-header {
  width: 100%;
  background: white;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  border-bottom: 1px solid #e6e4e4;
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.site-logo {
  display: flex;
  align-items: center;
}

.site-logo:hover {
  background-color: rgba(0, 0, 0, 0.02);
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #333333;
  letter-spacing: 0;
}

.header-divider {
  color: #9e9e9e;
  font-size: 18px;
  font-weight: 300;
}

.header-path {
  color: #616161;
  font-size: 16px;
  font-weight: 400;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.action-btn {
  font-weight: 500;
  padding: 8px 20px;
  border-radius: 6px;
  transition: all 0.2s;
  justify-content: flex-end;
}

.cancel-btn {
  border-color: #8a8b8c;
  color: #5b5d60;
}

.cancel-btn:hover {
  border-color: #4f5153;
  background-color: #c2c3c5;
  color: #475569;
}


.publish-btn {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  border: none;
}

.publish-btn:hover {
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2);
}

.article-main {
  flex: 1;
  padding: 10px 0;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
}

.article-container {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.title-section {
  position: relative;
}

.title-input {
  width: 100%;
  border: none;
  outline: none;
  font-size: 32px;
  font-weight: 700;
  color: #0f172a;
  background: transparent;
  padding: 8px 0;
  line-height: 1.3;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
}

.title-input::placeholder {
  color: #94a3b8;
  font-weight: 500;
}

.title-underline {
  height: 2px;
  background: linear-gradient(90deg, #3b82f6, #8b5cf6);
  transform: scaleX(0);
  transition: transform 0.3s ease;
  margin-top: 4px;
}

.title-input:focus + .title-underline {
  transform: scaleX(1);
}

.title-counter {
  text-align: right;
  font-size: 12px;
  color: #94a3b8;
  margin-top: 4px;
}

.category-tag-section {
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  min-height: 100px;
  overflow: auto;
}

.category-wrapper {
  display: flex;
  gap: 30px;
}

@media (max-width: 768px) {
  .category-wrapper {
    flex-direction: column;
    gap: 20px;
  }
}

.category-section, .tags-section {
  flex: 1;
}

.category-section {
  flex: 0 0 25%;
}

.tags-section {
  flex: 0 0 70%;
  max-height: 150px;
  overflow: auto;
}

.section-label {
  font-size: 14px;
  font-weight: 600;
  color: #475569;
  margin-bottom: 8px;
}

.category-select, .tags-select {
  width: 100%;
}

.category-select .el-select__wrapper,
.tag-select .el-select__wrapper {
  border-radius: 4px;
  border: 1px solid #e0e0e0;
  transition: all 0.3s ease;
  box-shadow: none;
}

.category-select .el-select__wrapper:hover,
.tag-select .el-select__wrapper:hover {
  border-color: #9e9e9e;
}

.category-select .el-select__wrapper.is-focus,
.tag-select .el-select__wrapper.is-focus {
  border-color: #0077ff;
  box-shadow: 0 0 0 1px rgba(0, 119, 255, 0.1);
}

.tags-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}

.tag-item {
  background: linear-gradient(135deg, #f1f5f9, #e2e8f0);
  border: none;
  color: #475569;
  font-weight: 500;
  border-radius: 6px;
  padding: 4px 10px;
}

.tag-item:hover {
  background: linear-gradient(135deg, #e2e8f0, #cbd5e1);
}

.editor-section {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.editor-section .section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 5px 0;
}

.editor-actions {
  display: flex;
  gap: 8px;
}

.editor-action-btn {
  color: #64748b;
  transition: color 0.2s;
}

.editor-action-btn:hover {
  color: #3b82f6;
}

.vditor-container {
  padding: 0;
}


.vditor-container ::v-deep(.vditor-reset) {
  padding: 10px 10px !important;
}

:deep(#vditor-editor) {
  border: none !important;
}

:deep(#vditor-editor .vditor-toolbar) {
  border: none !important;
  background-color: #f8fafc !important;
  border-radius: 8px !important;
  padding: 8px !important;
}

:deep(#vditor-editor .vditor-toolbar__item) {
  border-radius: 4px !important;
}

:deep(#vditor-editor .vditor-toolbar__item:hover) {
  background-color: #e2e8f0 !important;
}

:deep(#vditor-editor .vditor-content) {
  border: none !important;
  border-top: 1px solid #e2e8f0 !important;
}

.additional-section {
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.additional-section .section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px dashed #eae9e9;
}

.additional-section .section-header .section-label {
  font-size: 18px;
}

.additional-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
  margin-top: 15px;
}

.cover-and-settings-container {
  display: flex;
  gap: 200px;
}

.cover-section {
  width: 40%;
}

.settings-section {
  width: 40%;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
}

.cover-section .cover-upload {
  width: 100%;
}

.cover-section .cover-uploader {
  max-width: 100%;
}

.cover-section .cover-preview {
  max-width: 100%;
}

.additional-item {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.item-label {
  font-size: 14px;
  font-weight: 600;
  color: #475569;
}

.cover-upload {
  width: 100%;
}

.cover-preview {
  position: relative;
  width: 100%;
  max-width: 400px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.cover-image {
  width: 100%;
  height: auto;
  display: block;
  aspect-ratio: 16/9;
  object-fit: cover;
}

.cover-actions {
  position: absolute;
  top: 12px;
  right: 12px;
}

.cover-action-btn {
  background: rgba(0, 0, 0, 0.5);
  color: white;
  border: none;
}

.cover-action-btn:hover {
  background: rgba(0, 0, 0, 0.7);
}

.cover-uploader {
  border: 2px dashed #e2e8f0;
  border-radius: 12px;
  padding: 48px 24px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s;
  background-color: #f8fafc;
  max-width: 400px;
}

.cover-uploader:hover {
  border-color: #3b82f6;
  background-color: rgba(59, 130, 246, 0.02);
}

.cover-upload-icon {
  font-size: 48px;
  color: #94a3b8;
}

.cover-upload-text {
  font-size: 16px;
  font-weight: 500;
  color: #475569;
}

.cover-upload-hint {
  font-size: 12px;
  color: #94a3b8;
  margin-left: 10px;
}

.cover-upload-tip {
  font-size: 11px;
  color: #94a3b8;
  margin-top: 4px;
}

.uploading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 24px;
}

.uploading-text {
  font-size: 14px;
  color: #64748b;
}

.cover-progress {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 8px;
  background: rgba(0, 0, 0, 0.6);
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.summary-input :deep(.el-textarea__inner) {
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  padding: 12px;
  font-size: 14px;
  line-height: 1.6;
  background-color: #f8fafc;
  resize: vertical;
}

.summary-input :deep(.el-textarea__inner:hover) {
  border-color: #cbd5e1;
}

.summary-input :deep(.el-textarea__inner:focus) {
  border-color: #3b82f6;
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
}

.options-row {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
}

@media (max-width: 768px) {
  .options-row {
    flex-direction: column;
    gap: 15px;
  }
}

.option-item {
  display: flex;
  align-items: center;
  gap: 16px;
}

.option-label {
  font-size: 14px;
  color: #64748b;
  white-space: nowrap;
  width: 100px;
}

.option-radios {
  display: flex;
  gap: 20px;
  justify-content: flex-start;
}

.help-content h3 {
  margin-bottom: 16px;
  color: #1e293b;
}

.help-content ul {
  margin-bottom: 16px;
  padding-left: 20px;
}

.help-content li {
  margin-bottom: 8px;
  color: #475569;
  line-height: 1.6;
}

.help-content p {
  color: #64748b;
  font-size: 14px;
}

@media (max-width: 768px) {
  .header-content {
    padding: 0 16px;
  }

  .article-main {
    padding: 10px 0;
  }

  .title-input {
    font-size: 28px;
  }

  .category-tag-section, .editor-section, .additional-section {
    padding: 20px;
  }

  .editor-section .section-header,
  .additional-section .section-header {
    padding: 0;
  }

  .vditor-container {
    padding: 0;
  }

  .action-btn {
    padding: 8px 16px;
  }
}

@media (max-width: 480px) {
  .header-right {
    gap: 8px;
  }

  .action-btn {
    padding: 8px 12px;
    font-size: 14px;
  }

  .title-input {
    font-size: 24px;
  }

  .options-row {
    flex-direction: column;
    gap: 10px;
  }

  .option-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .option-radios {
    width: 100%;
  }
}
</style>
