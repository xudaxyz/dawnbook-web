<template>
  <div>
    <!-- 评论功能区域-->
    <div class="comment-section">
      <h3 class="comment-title">发表评论</h3>
      <div class="comment-input-area">
        <el-input
            v-model="newComment.content"
            type="textarea"
            :rows="4"
            placeholder="写下你的评论..."
            resize="none"
        ></el-input>
        <div class="comment-submit">
          <el-button type="primary" @click="submitComment">发表评论</el-button>
        </div>
      </div>
    </div>

    <!-- 评论列表-->
    <div class="comments-list">
      <h3 class="comments-title">{{ commentCount || 0 }} 条评论</h3>
      <!-- 主评论-->
      <div class="comment-item" v-for="comment in displayedComments" :key="comment.id">
        <div class="comment-avatar">
          <el-avatar :size="40" :src="comment.avatar"></el-avatar>
        </div>
        <div class="comment-content-wrapper">
          <div class="comment-content">
            <div class="comment-header">
              <span class="comment-username">{{ comment.nickname || comment.username }}</span>
              <span class="comment-time">{{ formatRelativeTime(comment.createTime) }}</span>
            </div>
            <!-- 评论内容展示或编辑模块-->
            <div v-if="!comment.isEditing" class="comment-body">{{ comment.content }}</div>
            <div v-else class="comment-edit">
              <el-input
                v-model="editComment"
                type="textarea"
                :rows="2"
                placeholder="请输入评论内容"
                class="edit-comment-input"
              ></el-input>
              <div class="comment-edit-actions">
                <el-button type="primary" size="small" @click="updateCommentAction(comment.id)">保存</el-button>
                <el-button size="small" @click="toggleEdit(comment)">取消</el-button>
              </div>
            </div>
            <!-- 评论操作按钮 -->
            <div class="comment-actions">
              <el-button 
                type="text" 
                size="small" 
                @click="comment.isLiked ? unlikeCommentAction(comment.id) : likeCommentAction(comment.id)"
                :class="{ 'liked': comment.isLiked }"
              >
                <font-awesome-icon v-if="comment.isLiked" :icon="['fas', 'thumbs-up']" color="#ffc107" class="icon-with-margin"></font-awesome-icon>
                    <font-awesome-icon v-else :icon="['far', 'thumbs-up']" class="icon-with-margin"></font-awesome-icon>
                 {{ comment.likeCount || 0 }}
              </el-button>
              <el-button type="text" size="small" @click="toggleReply(comment.id)">
                <font-awesome-icon :icon="['fas', 'comment-dots']" class="icon-with-margin"></font-awesome-icon>
                回复
              </el-button>
              <!-- 只有当前用户的评论才显示编辑和删除按钮-->
              <template v-if="isLoggedIn && userInfo && userInfo.id === comment.userId">
                <el-button type="text" size="small" @click="toggleEdit(comment)">
                  <font-awesome-icon :icon="['fas', 'pen-to-square']" class="icon-with-margin"></font-awesome-icon>
                  编辑
                </el-button>
                <el-button type="text" size="small" @click="deleteCommentAction(comment.id)">
                  <font-awesome-icon :icon="['fas', 'trash']" class="icon-with-margin"></font-awesome-icon>
                  删除
                </el-button>
              </template>
            </div>
          </div>
          <!-- 回复输入内容-->
          <div v-if="replyingCommentId === comment.id" class="comment-reply">
            <div class="comment-reply-content">
              <el-input
                v-model="(newComment.replies[comment.id] || {}).content"
                type="textarea"
                :rows="2"
                placeholder="请输入回复内容"
                class="reply-input"
                @keyup.enter="replyComment(comment.id)"
              ></el-input>
              <div class="reply-actions">
                <el-button type="primary" size="small" @click="replyComment(comment.id)">
                  确认
                </el-button>
                <el-button size="small" @click="toggleReply(comment.id)">
                  取消
                </el-button>
              </div>
            </div>
          </div>
          <!-- 回复列表 -->
          <div v-if="comment.replies && comment.replies.length > 0" class="reply-list">
            <div class="reply-item" v-for="reply in comment.replies" :key="reply.id">
              <div class="reply-avatar">
                <el-avatar :size="30" :src="reply.avatar"></el-avatar>
              </div>
              <div class="reply-content-wrapper">
                <div class="reply-content">
                  <div class="reply-header">
                  <span class="reply-username">{{ reply.username }}</span>
                  <span class="reply-time">{{ formatRelativeTime(reply.commentCreateTime) }}</span>
                </div>
                  <div class="reply-body">
                    <span class="reply-to" v-if="reply.replyToUsername">@{{ reply.replyToUsername }}</span>
                    {{ reply.content }}
                  </div>
                  <div class="reply-actions">
                    <el-button
                        type="text"
                        size="small"
                        @click="reply.isLiked ? unlikeCommentAction(reply.id) : likeCommentAction(reply.id)"
                        :class="{ 'liked': reply.isLiked }"
                    >
                      <font-awesome-icon v-if="reply.isLiked" :icon="['fas', 'thumbs-up']" color="#ffc107" class="icon-with-margin"></font-awesome-icon>
                      <font-awesome-icon v-else :icon="['far', 'thumbs-up']" class="icon-with-margin"></font-awesome-icon>
                      {{ reply.likeCount || 0 }}
                    </el-button>
                    <el-button type="text" size="small" @click="toggleReply(reply.id)">
                        <font-awesome-icon :icon="['fas', 'comment-dots']" class="icon-with-margin"></font-awesome-icon>
                        回复
                      </el-button>
                      <!-- 只有当前用户的回复才显示编辑和删除按钮-->
                      <template v-if="isLoggedIn && userInfo && userInfo.id === reply.userId">
                        <el-button type="text" size="small" @click="toggleEdit(reply)">
                          <font-awesome-icon :icon="['fas', 'pen-to-square']" class="icon-with-margin"></font-awesome-icon>
                          编辑
                        </el-button>
                        <el-button type="text" size="small" @click="deleteCommentAction(reply.id)">
                          <font-awesome-icon :icon="['fas', 'trash']" class="icon-with-margin"></font-awesome-icon>
                          删除
                        </el-button>
                      </template>
                  </div>
                </div>
                <!-- 子评论的回复输入框-->
                <div v-if="replyingCommentId === reply.id" class="comment-reply reply-sub-reply">
                  <div class="comment-reply-content">
                    <el-input
                      v-model="(newComment.replies[reply.id] || {}).content"
                      type="textarea"
                      :rows="2"
                      placeholder="请输入回复内容"
                      class="reply-input"
                      @keyup.enter="replyComment(reply.id)"
                    ></el-input>
                    <div class="reply-actions">
                      <el-button type="primary" size="small" @click="replyComment(reply.id)">
                        确认
                      </el-button>
                      <el-button size="small" @click="toggleReply(reply.id)">
                        取消
                      </el-button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 加载更多按钮 -->
      <div v-if="showLoadMore" class="load-more-section">
        <el-button 
          type="primary" 
          plain 
          @click="loadMoreComments"
          :loading="loading"
        >
          加载更多评论
        </el-button>
      </div>
      
      <!-- 分页组件 -->
      <div v-if="showPagination" class="pagination-section">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[50, 100, 200]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="commentCount"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
      
      <div v-if="commentCount === 0" class="no-comments">
        <p>暂无评论, 快来发表你的看法!</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import { ElButton, ElInput, ElAvatar, ElMessage, ElPagination } from 'element-plus'

import { useAuthStore } from '@/stores/auth.js'
import { commentApi } from '@/api/index.js'
import { formatRelativeTime } from '@/utils/date/index.js'

const props = defineProps({
  articleId: {
    type: String,
    required: true
  },
  commentCount: {
    type: Number,
    default: 0
  }
})

const router = useRouter()
const comments = ref([])
const newComment = ref({content: '', replies: {}})
const replyingCommentId = ref(null)
const editComment = ref('')
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(20)
const showLoadMore = ref(true)
const showPagination = ref(false)

const authStore = useAuthStore()

// 使用storeToRefs从authStore中解构出登录状态和用户信息, 保持响应性
const { isLoggedIn, userInfo } = storeToRefs(authStore)

// 计算属性：显示的评论
const displayedComments = computed(() => {
  return comments.value
})

// 加载文章评论
const loadComments = async (pageNum = 1, pageSize = 10, isLoadMore = false) => {
  if (!props.articleId) return
  
  loading.value = true
  try {
    const result = await commentApi.getArticleComments(props.articleId, pageNum, pageSize)
    console.log("comment", result)
    if (result.code === 200) {
      const commentsData = result.data?.record || result.data || []
      
      // 处理评论数据
      const processComments = (comments) => {
        return comments.map(comment => {
          // 添加isLiked和isEditing状态
          const processedComment = {
            ...comment,
            isLiked: false,
            isEditing: false
          }
          
          // 处理子评论
          if (comment.replies && Array.isArray(comment.replies)) {
            processedComment.replies = processComments(comment.replies)
          } else {
            processedComment.replies = []
          }
          
          return processedComment
        })
      }
      
      // 处理加载更多逻辑
      if (isLoadMore) {
        const processedComments = processComments(commentsData)
        comments.value = [...comments.value, ...processedComments]
      } else {
        comments.value = processComments(commentsData)
      }
      
      // 更新显示状态
      if (comments.value.length >= 50) {
        showLoadMore.value = false
        showPagination.value = true
      } else if (comments.value.length >= props.commentCount) {
        showLoadMore.value = false
        showPagination.value = false
      }
    }
  } catch (error) {
    console.error('加载评论失败:', error)
    ElMessage.error('加载评论失败, 请稍后重试')
  } finally {
    loading.value = false
  }
}

// 加载更多评论
const loadMoreComments = async () => {
  currentPage.value++
  await loadComments(currentPage.value, 20, true)
}

// 处理页码变化
const handlePageChange = async (page) => {
  currentPage.value = page
  await loadComments(currentPage.value, pageSize.value)
}

// 处理每页大小变化
const handleSizeChange = async (size) => {
  pageSize.value = size
  currentPage.value = 1
  await loadComments(currentPage.value, pageSize.value)
}

// 查找评论或回复
const findComment = (commentId) => {
  // 首先在顶级评论中查找
  let found = comments.value.find(comment => comment.id === commentId)
  if (found) {
    return found
  }
  
  // 然后在所有评论的回复中查找
  for (const comment of comments.value) {
    if (comment.replies) {
      found = comment.replies.find(reply => reply.id === commentId)
      if (found) {
        return found
      }
    }
  }
  
  return null
}
// 回复评论
const replyComment = async (commentId) => {
  // 检查用户是否登录, 未登录则跳转到登录页面
  if (!authStore.ensureLoggedIn()) {
    return
  }

  const replyContent = newComment.value.replies[commentId]?.content?.trim()
  if (!replyContent) {
    ElMessage.warning('请输入回复内容');
    return
  }

  try {
    // 查找被回复的评论
    const repliedComment = findComment(commentId)
    
    // 调用API提交回复
    const result = await commentApi.replyToComment(
      props.articleId, 
      commentId, 
      replyContent,
      repliedComment?.id, // replyToUserId
      repliedComment?.username // replyToUsername
    )
    
    if (result.code === 200) {
      // 提交成功, 重新加载评论列表
      refreshComments()
      // 清空回复输入框并隐藏
      delete newComment.value.replies[commentId]
      replyingCommentId.value = null
      ElMessage.success('回复发表成功')
    } else if (result.code === 401) {
      // 后端返回未授权,可能是token过期
      ElMessage.warning('登录已过期,请重新登录');
      await router.push({path: '/login', query: {redirect: `/article/${props.articleId}`}})
    } else {
      ElMessage.error(result.message || '回复发表失败')
    }
  } catch (error) {
    // 如果是401错误, 重新检查登录状态并引导用户重新登录
    if (error.response?.status === 401) {
      ElMessage.warning('登录已过期,请重新登录')
      if (!authStore.ensureLoggedIn()) {
      }
    } else {
      ElMessage.error('回复发表失败, 请稍后再试')
    }
  }
}
// 点赞评论
const likeCommentAction = async (commentId) => {
  // 检查用户是否登录, 未登录则跳转到登录页面
  if (!authStore.ensureLoggedIn()) {
    return
  }

  // 检查commentId是否有效
  if (!commentId) {
    ElMessage.error('点赞失败：评论ID无效')
    return
  }

  try {
    // 调用API点赞评论
    const result = await commentApi.likeComment(commentId)
    
    if (result.code === 200) {
      // 更新本地评论数据
      const comment = findCommentById(commentId)
      if (comment) {
        comment.likeCount = (comment.likeCount || 0) + 1
        comment.isLiked = true
      }
      ElMessage.success('点赞成功')
    } else if (result.code === 401) {
      ElMessage.warning('登录已过期,请重新登录')
      await router.push({path: '/login', query: {redirect: `/article/${props.articleId}`}})
    } else {
      ElMessage.error(result.message || '点赞失败')
    }
  } catch (error) {
    // 如果出现401错误, 重新检查登录状态并引导用户重新登录
    if (error.response?.status === 401) {
      ElMessage.warning('登录已过期,请重新登录')
      if (!authStore.ensureLoggedIn()) {
      }
    } else {
      ElMessage.error('点赞失败, 请稍后再试')
    }
  }
}

// 取消点赞评论
const unlikeCommentAction = async (commentId) => {
  if (!authStore.ensureLoggedIn()) {
    return
  }

  // 检查commentId是否有效
  if (!commentId) {
    ElMessage.error('取消点赞失败: 评论ID无效')
    return
  }

  try {
    // 调用API取消点赞评论
    const result = await commentApi.unlikeComment(commentId)
    
    if (result.code === 200) {
      // 更新本地评论数据
      const comment = findCommentById(commentId)
      if (comment) {
        comment.likeCount = Math.max(0, (comment.likeCount || 0) - 1)
        comment.isLiked = false
      }
      ElMessage.success('取消点赞成功')
    } else if (result.code === 401) {
      ElMessage.warning('登录已过期,请重新登录')
      await router.push({path: '/login', query: {redirect: `/article/${props.articleId}`}})
    } else {
      ElMessage.error(result.message || '取消点赞失败')
    }
  } catch (error) {
    if (error.response?.status === 401) {
      ElMessage.warning('登录已过期,请重新登录')
      if (!authStore.ensureLoggedIn()) {
      }
    } else {
      ElMessage.error('取消点赞失败, 请稍后再试!')
    }
  }
}

// 更新评论
const updateCommentAction = async (commentId) => {
  const updatedContent = editComment.value?.trim()
  if (!updatedContent) {
    ElMessage.warning('请输入评论内容')
    return
  }

  try {
    // 调用API更新评论
    const result = await commentApi.updateComment(commentId, updatedContent)
    
    if (result.code === 200) {
      // 更新本地评论数据
      const comment = findCommentById(commentId)
      if (comment) {
        comment.content = updatedContent
        comment.isEditing = false
      }
      // 清空编辑内容
      editComment.value = ''
      ElMessage.success('评论更新成功')
    } else if (result.code === 401) {
      ElMessage.warning('登录已过期,请重新登录')
      await router.push({path: '/login', query: {redirect: `/article/${props.articleId}`}})
    } else {
      ElMessage.error(result.message || '评论更新失败')
    }
  } catch (error) {
    // 如果出现01错误, 重新检查登录状态并引导用户重新登录
    if (error.response?.status === 401) {
      ElMessage.warning('登录已过期,请重新登录')
      if (!authStore.ensureLoggedIn()) {
      }
    } else {
      ElMessage.error('更新失败, 请稍后再试!')
    }
  }
}

// 删除评论
const deleteCommentAction = async (commentId) => {
  try {
    // 调用API删除评论
    const result = await commentApi.deleteComment(commentId)
    
    if (result.code === 200) {
      // 重新加载评论列表
      await loadComments()
      ElMessage.success('评论删除成功')
    } else if (result.code === 401) {
      ElMessage.warning('登录已过期,请重新登录')
      await router.push({path: '/login', query: {redirect: `/article/${props.articleId}`}})
    } else {
      ElMessage.error(result.message || '评论删除失败')
    }
  } catch (error) {
    if (error.response?.status === 401) {
      ElMessage.warning('登录已过期,请重新登录')
      if (!authStore.ensureLoggedIn()) {
      }
    } else {
      ElMessage.error('删除失败, 请稍后再试')
    }
  }
}

// 查找评论(递归)
const findCommentById = (commentId) => {
  // 检查commentId是否有效
  if (!commentId) {
    return null
  }

  const searchComment = (commentsList) => {
    for (const comment of commentsList) {
      // 检查当前评论是否匹配
      if (comment.id === commentId) {
        return comment
      }
      // 递归查找回复
      if (comment.replies && comment.replies.length > 0) {
        const found = searchComment(comment.replies)
        if (found) {
          return found
        }
      }
    }
    return null
  }

  return searchComment(comments.value)
}

// 切换回复模式
const toggleReply = (commentId) => {
  if (!authStore.ensureLoggedIn()) {
    return
  }
  
  if (replyingCommentId.value === commentId) {
    replyingCommentId.value = null
    // 清空回复内容
    delete newComment.value.replies[commentId]
  } else {
    // 先清空之前的回复内容
    delete newComment.value.replies[replyingCommentId.value]
    replyingCommentId.value = commentId
    // 确保回复内容对象存在
    newComment.value.replies[commentId] = { content: '' }
  }
}

// 切换编辑模式
const toggleEdit = (comment) => {
  if (comment.isEditing) {
    comment.isEditing = false
    editComment.value = ''
  } else {
    comment.isEditing = true
    editComment.value = comment.content
  }
}

// 提交评论
const submitComment = async () => {
  if (!authStore.ensureLoggedIn()) {
    return
  }

  if (!newComment.value.content.trim()) {
    ElMessage.warning('请输入评论内容')
    return
  }

  if (!props.articleId) {
    ElMessage.warning('文章ID不存在')
    return
  }

  try {
    // 调用API提交评论
    const result = await commentApi.submitComment(props.articleId, newComment.value.content)
    
    if (result.code === 200) {
      // 提交成功, 重新加载评论列表
      refreshComments()
      // 清空评论输入内容
      newComment.value.content = ''
      ElMessage.success('评论发表成功')
    } else if (result.code === 401) {
      ElMessage.warning('登录已过期,请重新登录')
      await router.push({path: '/login', query: {redirect: `/article/${props.articleId}`}})
    } else {
      ElMessage.error(result.message || '评论发表失败')
    }
  } catch (error) {
    if (error.response?.status === 401) {
      ElMessage.warning('登录已过期,请重新登录')
      if (!authStore.ensureLoggedIn()) {
      }
    } else {
      ElMessage.error('评论发表失败, 请稍后再试')
    }
  }
}

// 初始加载评论
loadComments()

// 暴露方法供父组件调用
const refreshComments = () => {
  currentPage.value = 1
  showLoadMore.value = true
  showPagination.value = false
  comments.value = []
  loadComments()
}

defineExpose({
  refreshComments
})
</script>

<style scoped>
/* 评论区域样式 */
.comment-section {
  width: 100%;
  background-color: #ffffff;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  padding: 10px 0;
}

.comment-title {
  font-size: 20px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 20px;
}

.comment-input-area {
  margin-bottom: 20px;
}

.comment-submit {
  display: flex;
  justify-content: flex-end;
  margin-top: 12px;
}

.comments-list {
  background-color: #ffffff;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  padding: 24px 5px;
}

.comments-title {
  font-size: 20px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 24px;
}

.comment-item {
  display: flex;
  gap: 16px;
  padding: 16px 0;
  border-bottom: 1px solid #ebeef5;
}

.comment-item:last-child {
  padding-bottom: 0;
  border-bottom: none;
}

.comment-avatar {
  flex-shrink: 0;
}

.comment-content-wrapper {
  flex: 1;
}

.comment-content {
  width: 100%;
}

.comment-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.comment-username,
.reply-username {
  font-weight: 500;
}

.comment-time,
.reply-time {
  font-size: 12px;
  color: #909399;
}

.comment-body {
  font-size: 14px;
  line-height: 1.8;
  color: #303133;
  white-space: pre-wrap;
  word-break: break-word;
  margin-bottom: 8px;
}

/* 评论操作按钮 */
.comment-actions {
  display: flex;
  gap: 15px;
  margin-top: 12px;
}

/* 图标与内容之间的间距 */
.icon-with-margin {
  margin-right: 5px;
}

.comment-actions .el-button,
.reply-actions .el-button {
  padding: 0;
  font-size: 12px;
  color: #909399;
}

.comment-actions .el-button:hover,
.reply-actions .el-button:hover {
  color: #409eff;
}

.comment-actions .el-button.liked,
.reply-actions .el-button.liked {
  color: #409eff;
}

.comment-actions .icon,
.reply-actions .icon {
  margin-right: 4px;
}

/* 回复相关样式 */
.comment-reply {
  margin-top: 12px;
  padding-left: 40px;
  background-color: #fafafa;
  padding-top: 12px;
  padding-bottom: 12px;
  border-radius: 4px;
}

.comment-reply-content {
  width: 100%;
}

.reply-sub-reply {
  margin-top: 8px;
  padding-left: 30px;
  margin-left: 0;
  background-color: transparent;
  border-radius: 4px;
}

.reply-input {
  margin-bottom: 10px;
  background-color: #ffffff;
  border-radius: 4px;
}

.reply-actions {
  display: flex;
  gap: 16px;
  margin-top: 4px;
}

.reply-list {
  margin-top: 12px;
  padding-left: 40px;
  background-color: #fafafa;
  border-radius: 4px;
  padding-top: 8px;
  padding-bottom: 8px;
}

.reply-count {
  font-size: 12px;
  color: #909399;
  margin-bottom: 12px;
  padding-left: 4px;
}

.reply-item {
  display: flex;
  gap: 10px;
  padding: 10px 0;
  border-bottom: 1px solid #f5f5f5;
}

.reply-item:last-child {
  border-bottom: none;
}

.reply-avatar {
  flex-shrink: 0;
  margin-top: 2px; /* 调整头像位置, 使其与用户名对齐 */
}

.reply-content {
  width: 100%;
}

.reply-content-wrapper {
  flex: 1;
}

.reply-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
}

.reply-username {
  font-size: 13px;
  font-weight: 700;
  color: #409eff;
  margin-right: 8px;
}

.reply-time {
  font-size: 12px;
  color: #909399;
}

.reply-body {
  font-size: 12px;
  line-height: 1.6;
  color: #303133;
  white-space: pre-wrap;
  word-break: break-word;
  margin-bottom: 6px;
}

.reply-body .reply-to {
  color: #409eff;
  font-weight: 500;
  margin-right: 4px;
  background-color: rgba(64, 158, 255, 0.1);
  padding: 1px 4px;
  border-radius: 2px;
  font-size: 11px;
}

.reply-actions {
  display: flex;
  gap: 16px;
  margin-top: 8px;
}

.reply-actions .el-button {
  padding: 0;
  font-size: 12px;
  color: #909399;
}

.reply-actions .el-button:hover {
  color: #409eff;
}

.reply-actions .el-button:hover {
  color: #409eff;
}

.reply-actions .el-button.liked {
  color: #409eff;
}

.comment-reply .reply-actions .el-button {
  padding: 5px 15px;
  font-size: 12px;
}

.comment-reply .reply-actions .el-button--primary {
  color: #ffffff;
  background-color: #409eff;
  border-color: #409eff;
}

.comment-reply .reply-actions .el-button--primary:hover {
  background-color: #66b1ff;
  border-color: #66b1ff;
}

.comment-reply .reply-actions .el-button--default {
  color: #606266;
  background-color: #ffffff;
  border-color: #dcdfe6;
}

/* 编辑评论样式 */
.comment-edit {
  margin-bottom: 8px;
}

.edit-comment-input {
  margin-bottom: 8px;
}

.comment-edit-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.loading-container {
  background-color: #ffffff;
  border-radius: 4px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  padding: 24px;
}

.no-comments, .no-related-articles {
  text-align: center;
  padding: 40px 0;
  color: #909399;
  font-size: 14px;
}

/* 加载更多按钮样式 */
.load-more-section {
  display: flex;
  justify-content: center;
  margin-top: 20px;
  padding: 10px 0;
}

/* 分页组件样式 */
.pagination-section {
  margin-top: 20px;
  padding: 10px 0;
  display: flex;
  justify-content: center;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .load-more-section {
    margin-top: 15px;
  }
  
  .pagination-section {
    margin-top: 15px;
  }
  
  .pagination-section .el-pagination {
    font-size: 12px;
  }
}
</style>
