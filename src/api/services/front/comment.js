// 前台评论相关API服务
import { request } from '../../core/request';

// 基础URL
const BASE_URL = '/comment';

/**
 * 分页获取文章评论
 * @param {Number|String} articleId - 文章ID
 * @param {Number} pageNum - 页码
 * @param {Number} pageSize - 每页大小
 * @returns {Promise} - 评论列表
 */
export const getArticleComments = (articleId, pageNum = 1, pageSize = 10) => {
    return request({
        url: `${BASE_URL}/article/${articleId}`,
        method: 'GET',
        params: {
            pageNum,
            pageSize
        }
    });
};

/**
 * 提交评论
 * @param {Number|String} articleId - 文章ID
 * @param {String} commentContent - 评论内容
 * @param {Number|String|null} parentCommentId - 父评论ID, 默认为null
 * @param {Number|String|null} replyToUserId - 回复用户ID, 默认为null
 * @param {String|null} replyToUsername - 回复用户名, 默认为null
 * @returns {Promise} - 提交结果
 */
export const submitComment = (articleId, commentContent, parentCommentId = null, replyToUserId = null, replyToUsername = null) => {
    return request({
        url: `${BASE_URL}/add/${articleId}`,
        method: 'POST',
        data: {
            content: commentContent,
            parentCommentId,
            replyToUserId,
            replyToUsername
        }
    });
};

/**
 * 点赞评论
 * @param {Number|String} commentId - 评论ID
 * @returns {Promise} - 点赞结果
 */
export const likeComment = (commentId) => {
    return request({
        url: `${BASE_URL}/like/${commentId}`,
        method: 'POST'
    });
};

/**
 * 取消点赞评论
 * @param {Number|String} commentId - 评论ID
 * @returns {Promise} - 取消点赞结果
 */
export const unlikeComment = (commentId) => {
    return request({
        url: `${BASE_URL}/unlike/${commentId}`,
        method: 'POST'
    });
};

/**
 * 更新评论
 * @param {Number|String} commentId - 评论ID
 * @param {String} newContent - 新评论内容
 * @returns {Promise} - 更新结果
 */
export const updateComment = (commentId, newContent) => {
    return request({
        url: `${BASE_URL}/update/${commentId}`,
        method: 'PUT',
        data: {
            content: newContent
        }
    });
};

/**
 * 删除评论
 * @param {Number|String} commentId - 评论ID
 * @returns {Promise} - 删除结果
 */
export const deleteComment = (commentId) => {
    return request({
        url: `${BASE_URL}/delete/${commentId}`,
        method: 'DELETE'
    });
};

/**
 * 回复评论
 * @param {Number|String} articleId - 文章ID
 * @param {Number|String} commentId - 评论ID
 * @param {String} replyContent - 回复内容
 * @param {Number|String|null} replyToUserId - 回复用户ID, 默认为null
 * @param {String|null} replyToUsername - 回复用户名, 默认为null
 * @returns {Promise} - 回复结果
 */
export const replyToComment = (articleId, commentId, replyContent, replyToUserId = null, replyToUsername = null) => {
    return request({
        url: `${BASE_URL}/${articleId}/reply/${commentId}`,
        method: 'POST',
        data: {
            content: replyContent,
            replyToUserId,
            replyToUsername
        }
    });
};

// 评论相关API集合
export const commentApi = {
    getArticleComments,
    submitComment,
    likeComment,
    unlikeComment,
    updateComment,
    deleteComment,
    replyToComment
};

// 默认导出
export default commentApi;