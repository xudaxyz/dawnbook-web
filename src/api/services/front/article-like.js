// 前台文章点赞相关API服务
import { request } from '../../core/request';

/**
 * 点赞文章
 * @param {Number|String} articleId - 文章ID
 * @returns {Promise} - 点赞结果
 */
export const likeArticle = (articleId) => {
    return request({
        url: `/articles/${articleId}/likes`,
        method: 'POST'
    });
};

/**
 * 取消点赞
 * @param {Number|String} articleId - 文章ID
 * @returns {Promise} - 取消点赞结果
 */
export const unlikeArticle = (articleId) => {
    return request({
        url: `/articles/${articleId}/likes`,
        method: 'DELETE'
    });
};

/**
 * 检查是否已点赞
 * @param {Number|String} articleId - 文章ID
 * @returns {Promise} - 点赞状态
 */
export const checkLikeStatus = (articleId) => {
    return request({
        url: `/articles/${articleId}/likes/status`,
        method: 'GET'
    });
};

/**
 * 获取文章的点赞数量
 * @param {Number|String} articleId - 文章ID
 * @returns {Promise} - 点赞数量
 */
export const getLikeCount = (articleId) => {
    return request({
        url: `/articles/${articleId}/likes/count`,
        method: 'GET'
    });
};

/**
 * 检查是否已点赞(兼容旧接口)
 * @param {Number|String} articleId - 文章ID
 * @returns {Promise} - 点赞状态
 */
export const isArticleLiked = (articleId) => {
    return request({
        url: `/articles/${articleId}/likes/is-liked`,
        method: 'GET'
    });
};

// 文章点赞相关API集合
export const articleLikeApi = {
    likeArticle,
    unlikeArticle,
    checkLikeStatus,
    getLikeCount,
    isArticleLiked
};

// 默认导出
export default articleLikeApi;