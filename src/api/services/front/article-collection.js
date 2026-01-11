// 前台文章收藏相关API服务
import { request } from '../../core/request';

const BASE_URL = '/collection';

/**
 * 收藏文章
 * @param {Number|String} articleId - 文章ID
 * @returns {Promise} - 收藏结果
 */
export const collectArticle = (articleId) => {
    return request({
        url: `${BASE_URL}/article/${articleId}`,
        method: 'POST'
    });
};

/**
 * 取消收藏文章
 * @param {Number|String} articleId - 文章ID
 * @returns {Promise} - 取消收藏结果
 */
export const unCollectArticle = (articleId) => {
    return request({
        url: `${BASE_URL}/article/cancel/${articleId}`,
        method: 'POST'
    });
};

/**
 * 检查用户是否已收藏文章
 * @param {Number|String} articleId - 文章ID
 * @returns {Promise} - 收藏状态
 */
export const checkCollectStatus = (articleId) => {
    return request({
        url: `${BASE_URL}/article/${articleId}/status`,
        method: 'GET'
    });
};

/**
 * 获取文章的收藏数量
 * @param {Number|String} articleId - 文章ID
 * @returns {Promise} - 收藏数量
 */
export const getArticleCollectCount = (articleId) => {
    return request({
        url: `${BASE_URL}/article/${articleId}/count`,
        method: 'GET'
    });
};

/**
 * 获取当前用户的收藏数量
 * @returns {Promise} - 用户收藏数量
 */
export const getUserCollectCount = (userId) => {
    return request({
        url: `${BASE_URL}/user/${userId}/count`,
        method: 'GET'
    });
};

/**
 * 获取用户收藏的文章列表
 * @param {Number} page - 页码, 默认1
 * @param {Number} pageSize - 每页数量, 默认10
 * @param userId
 * @returns {Promise} - 用户收藏文章列表
 */
export const getUserCollectedArticles = (page = 1, pageSize = 10, userId) => {
    return request({
        url: `${BASE_URL}/user/${userId}/collections`,
        method: 'GET',
        params: {
            page,
            pageSize,
            userId
        }
    });
};

// 收藏相关API集合
export const articleCollectionApi = {
    collectArticle,
    unCollectArticle,
    checkCollectStatus,
    getArticleCollectCount,
    getUserCollectCount,
    getUserCollectedArticles
};

// 默认导出
export default articleCollectionApi;