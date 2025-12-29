// 前台文章相关API服务
import { request } from '../../core/request';

// 基础URL
const BASE_URL = '/article';
const INDEX_BASE_URL = '/index';

/**
 * 获取文章列表
 * @param {Object} params - 查询参数 {pageNum, pageSize, articleType, categoryId, tagId, keyword}
 * @returns {Promise} - 文章列表
 */
export const getArticleList = (params) => {
    // 将前端的type参数转换为后端需要的articleType
    if (params && params.type) {
        params.articleType = params.type;
        delete params.type;
    }
    return request({
        url: `${BASE_URL}`,
        method: 'GET',
        params
    });
};

/**
 * 根据分类ID获取文章列表
 * @param {Number|String} categoryId - 分类ID
 * @param {Object} params - 分页参数 {pageNum, pageSize}
 * @returns {Promise} - 文章列表
 */
export const getArticlesByCategory = (categoryId, params) => {
    return request({
        url: `${BASE_URL}/category/${categoryId}`,
        method: 'GET',
        params
    });
};

/**
 * 根据标签ID获取文章列表
 * @param {Number|String} tagId - 标签ID
 * @param {Object} params - 分页参数 {pageNum, pageSize}
 * @returns {Promise} - 文章列表
 */
export const getArticlesByTag = (tagId, params) => {
    return request({
        url: `${BASE_URL}/tag/${tagId}`,
        method: 'GET',
        params
    });
};

/**
 * 搜索文章
 * @param {Object} params - 搜索参数 {keyword, pageNum, pageSize}
 * @returns {Promise} - 搜索结果
 */
export const searchArticles = (params) => {
    return request({
        url: `${BASE_URL}/search`,
        method: 'GET',
        params
    });
};

/**
 * 获取文章详情
 * @param {Number|String} articleId - 文章ID
 * @returns {Promise} - 文章详情
 */
export const getArticleDetailById = (articleId) => {
    return request({
        url: `${BASE_URL}/detail/${articleId}`,
        method: 'GET'
    });
};

/**
 * 获取用户文章列表
 * @param {Number|String} userId - 用户ID
 * @param {Object} params - 查询参数 {pageNum, pageSize, status}
 * @returns {Promise} - 文章列表
 */
export const getUserArticles = (userId, params) => {
    return request({
        url: `${BASE_URL}/${userId}/userArticles`,
        method: 'GET',
        params
    });
};

/**
 * 获取用户文章统计数据
 * @param {Object} params - 统计参数 {days}
 * @returns {Promise} - 统计数据
 */
export const getUserArticleStats = (params) => {
    return request({
        url: `${BASE_URL}/stats`,
        method: 'GET',
        params
    });
};

/**
 * 创建文章
 * @param {Object} articleData - 文章数据
 * @returns {Promise} - 创建结果
 */
export const createArticle = (articleData) => {
    return request({
        url: `${BASE_URL}/create`,
        method: 'POST',
        data: articleData
    });
};

/**
 * 更新文章
 * @param {Number|String} articleId - 文章ID
 * @param {Object} articleData - 文章数据
 * @returns {Promise} - 更新结果
 */
export const updateArticle = (articleId, articleData) => {
    return request({
        url: `${BASE_URL}/update/${articleId}`,
        method: 'POST',
        data: articleData
    });
};

/**
 * 设置文章置顶
 * @param {Number|String} articleId - 文章ID
 * @param {Boolean} top - 是否置顶
 * @returns {Promise} - 设置结果
 */
export const setArticleTop = (articleId, top) => {
    return request({
        url: `${BASE_URL}/${articleId}/top`,
        method: 'POST',
        params: {top}
    });
};

/**
 * 恢复文章(从回收站恢复)
 * @param {Number|String} articleId - 文章ID
 * @returns {Promise} - 恢复结果
 */
export const restoreArticle = (articleId) => {
    return request({
        url: `${BASE_URL}/${articleId}/restore`,
        method: 'POST'
    });
};

/**
 * 删除文章(逻辑删除, 移至回收站)
 * @param {Number|String} articleId - 文章ID
 * @returns {Promise} - 删除结果
 */
export const deleteArticle = (articleId) => {
    return request({
        url: `${BASE_URL}/${articleId}`,
        method: 'DELETE'
    });
};

/**
 * 彻底删除文章(物理删除)
 * @param {Number|String} articleId - 文章ID
 * @returns {Promise} - 删除结果
 */
export const permanentlyDeleteArticle = (articleId) => {
    return request({
        url: `${BASE_URL}/${articleId}/permanently`,
        method: 'DELETE'
    });
};



// 前台文章相关API集合
export const articleApi = {
    getArticleList,
    getArticlesByCategory,
    getArticlesByTag,
    searchArticles,
    getArticleDetailById,
    getUserArticles,
    getUserArticleStats,
    createArticle,
    updateArticle,
    setArticleTop,
    restoreArticle,
    deleteArticle,
    permanentlyDeleteArticle,
};

// 默认导出
export default articleApi;