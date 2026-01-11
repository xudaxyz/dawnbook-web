// 前台文章分享相关API服务
import { request } from '../../core/request';

const BASE_URL = '/share';

/**
 * 分享文章
 * @param {Number|String} articleId - 文章ID
 * @returns {Promise} - 分享结果
 */
export const shareArticle = (articleId) => {
    return request({
        url: `${BASE_URL}/article/${articleId}`,
        method: 'POST'
    });
};

/**
 * 取消分享
 * @param {Number|String} articleId - 文章ID
 * @returns {Promise} - 取消分享结果
 */
export const unshareArticle = (articleId) => {
    return request({
        url: `${BASE_URL}/article/cancel/${articleId}`,
        method: 'POST'
    });
};

/**
 * 检查是否已转发
 * @param {Number|String} articleId - 文章ID
 * @returns {Promise} - 分享状态
 */
export const checkShareStatus = (articleId) => {
    return request({
        url: `${BASE_URL}/article/${articleId}/status`,
        method: 'GET'
    });
};

/**
 * 获取文章的分享数量
 * @param {Number|String} articleId - 文章ID
 * @returns {Promise} - 分享数量
 */
export const getShareCount = (articleId) => {
    return request({
        url: `${BASE_URL}/article/${articleId}/count`,
        method: 'GET'
    });
};

// 文章分享相关API集合
export const articleShareApi = {
    shareArticle,
    unshareArticle,
    checkShareStatus,
    getShareCount
};

// 默认导出
export default articleShareApi;