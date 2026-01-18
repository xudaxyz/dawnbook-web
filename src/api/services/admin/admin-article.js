// 后台文章相关API服务
import { request } from '../../core/request';

// 基础URL
const ADMIN_BASE_URL = '/admin/article';

/**
 * 管理员获取所有文章
 * @param {Object} params - 查询参数 {pageNum, pageSize, status, keyword}
 * @returns {Promise} - 文章列表
 */
export const getArticleListByAdmin = (params) => {
    return request({
        url: `${ADMIN_BASE_URL}/all`,
        method: 'GET',
        params: params
    });
};

/**
 * 管理员获取待审核文章列表
 * @param {Object} params - 分页参数 {pageNum, pageSize}
 * @returns {Promise} - 待审核文章列表
 */
export const getPendingArticles = (params) => {
    return request({
        url: `${ADMIN_BASE_URL}/pending`,
        method: 'GET',
        params
    });
};

/**
 * 管理员搜索文章
 * @param {Object} params - 搜索参数 {keyword, pageNum, pageSize, status}
 * @returns {Promise} - 搜索结果
 */
export const searchArticlesByAdmin = (params) => {
    return request({
        url: `${ADMIN_BASE_URL}/search`,
        method: 'GET',
        params
    });
};

/**
 * 获取所有文章统计数据
 * @param {Object} params - 统计参数 {days}
 * @returns {Promise} - 统计数据
 */
export const getAdminArticleStats = (params) => {
    return request({
        url: `${ADMIN_BASE_URL}/stats`,
        method: 'GET',
        params
    });
};

/**
 * 管理员审核文章
 * @param {Number|String} articleId - 文章ID
 * @param {Object} auditData - 审核数据 {status, reason}
 * @returns {Promise} - 审核结果
 */
export const auditArticle = (articleId, auditData) => {
    return request({
        url: `${ADMIN_BASE_URL}/${articleId}/audit`,
        method: 'POST',
        data: auditData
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
        url: `${ADMIN_BASE_URL}/${articleId}/top`,
        method: 'POST',
        params: { top }
    });
};

/**
 * 删除文章 (逻辑删除) 
 * @param {Number|String} articleId - 文章ID
 * @returns {Promise} - 删除结果
 */
export const deleteArticle = (articleId) => {
    return request({
        url: `${ADMIN_BASE_URL}/${articleId}`,
        method: 'DELETE'
    });
};

// 后台文章相关API集合
export const adminArticleApi = {
    getArticleListByAdmin,
    getPendingArticles,
    searchArticlesByAdmin,
    getAdminArticleStats,
    auditArticle,
    setArticleTop,
    deleteArticle
};

// 默认导出
export default adminArticleApi;