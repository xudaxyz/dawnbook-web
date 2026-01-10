// 前台文章分享相关API服务
import { request } from '../../core/request';

/**
 * 分享文章
 * @param {Number|String} articleId - 文章ID
 * @returns {Promise} - 分享结果
 */
export const shareArticle = (articleId) => {
    return request({
        url: `/articles/${articleId}/shares`,
        method: 'POST'
    });
};

/**
 * 获取文章的分享数量
 * @param {Number|String} articleId - 文章ID
 * @returns {Promise} - 分享数量
 */
export const getShareCount = (articleId) => {
    return request({
        url: `/articles/${articleId}/shares/count`,
        method: 'GET'
    });
};

// 文章分享相关API集合
export const articleShareApi = {
    shareArticle,
    getShareCount
};

// 默认导出
export default articleShareApi;