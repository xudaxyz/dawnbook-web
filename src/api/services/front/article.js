// 前台文章相关API服务
import {request} from '../../core/request';

// 基础URL
const BASE_URL = '/article';

/**
 * 获取文章列表
 * @param {Object} params - 查询参数 {pageNum, pageSize, articleType, categoryId, tagId, keyword}
 * @returns {Promise} - 文章列表
 */
export const getArticleList = (params) => {
    return request({
        url: `${BASE_URL}`,
        method: 'GET',
        params
    });
};

/**
 * 获取文章详情
 * @param {Number|String} articleId - 文章ID
 * @returns {Promise} - 文章详情
 */
export const getArticleDetail = (articleId) => {
    return request({
        url: `${BASE_URL}/${articleId}`,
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
        url: `${BASE_URL}/user/${userId}`,
        method: 'GET',
        params
    });
};

/**
 * 获取用户文章统计数据
 * @param {Number|String} userId - 用户ID
 * @param {Number} days - 统计天数
 * @returns {Promise} - 统计数据
 */
export const getUserArticleStats = (userId, days) => {
    return request({
        url: `${BASE_URL}/stats/${userId}`,
        method: 'GET',
        params: {days}
    });
};

/**
 * 创建文章
 * @param {Object} articleData - 文章数据
 * @returns {Promise} - 创建结果
 */
export const createArticle = (articleData) => {
    return request({
        url: `${BASE_URL}`,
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
        url: `${BASE_URL}/${articleId}`,
        method: 'PUT',
        data: articleData
    });
};

/**
 * 删除文章（逻辑删除）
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
 * 彻底删除文章
 * @param {Number|String} articleId - 文章ID
 * @returns {Promise} - 删除结果
 */
export const permanentlyDeleteArticle = (articleId) => {
    return request({
        url: `${BASE_URL}/${articleId}/permanent`,
        method: 'DELETE'
    });
};

/**
 * 恢复文章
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
 * 增加文章浏览量
 * @param {Number|String} articleId - 文章ID
 * @returns {Promise} - 操作结果
 */
export const increaseViewCount = (articleId) => {
    return request({
        url: `${BASE_URL}/${articleId}/view`,
        method: 'POST'
    });
};

/**
 * 更新文章点赞数
 * @param {Number|String} articleId - 文章ID
 * @param {Number} increment - 增量
 * @returns {Promise} - 操作结果
 */
export const updateLikeCount = (articleId, increment) => {
    return request({
        url: `${BASE_URL}/${articleId}/like`,
        method: 'POST',
        params: {increment}
    });
};

/**
 * 更新文章评论数
 * @param {Number|String} articleId - 文章ID
 * @param {Number} increment - 增量
 * @returns {Promise} - 操作结果
 */
export const updateCommentCount = (articleId, increment) => {
    return request({
        url: `${BASE_URL}/${articleId}/comment`,
        method: 'POST',
        params: {increment}
    });
};

/**
 * 更新文章转发数
 * @param {Number|String} articleId - 文章ID
 * @param {Number} increment - 增量
 * @returns {Promise} - 操作结果
 */
export const updateShareCount = (articleId, increment) => {
    return request({
        url: `${BASE_URL}/${articleId}/share`,
        method: 'POST',
        params: {increment}
    });
};

/**
 * 更新文章收藏数
 * @param {Number|String} articleId - 文章ID
 * @param {Number} increment - 增量
 * @returns {Promise} - 操作结果
 */
export const updateCollectCount = (articleId, increment) => {
    return request({
        url: `${BASE_URL}/${articleId}/collect`,
        method: 'POST',
        params: {increment}
    });
};

/**
 * 获取最新文章列表
 * @param {Number} limit - 限制数量
 * @returns {Promise} - 最新文章列表
 */
export const getLatestArticles = (limit) => {
    return request({
        url: `${BASE_URL}/latest`,
        method: 'GET',
        params: {limit}
    });
};

/**
 * 获取热门文章列表
 * @param {Number} limit - 限制数量
 * @returns {Promise} - 热门文章列表
 */
export const getHotArticles = (limit) => {
    return request({
        url: `${BASE_URL}/hot`,
        method: 'GET',
        params: {limit}
    });
};

// 前台文章相关API集合
export const articleApi = {
    getArticleList,
    getArticleDetail,
    getUserArticles,
    getUserArticleStats,
    createArticle,
    updateArticle,
    deleteArticle,
    permanentlyDeleteArticle,
    restoreArticle,
    setArticleTop,
    increaseViewCount,
    updateLikeCount,
    updateCommentCount,
    updateShareCount,
    updateCollectCount,
    getLatestArticles,
    getHotArticles
};

// 默认导出
export default articleApi;