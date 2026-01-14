// 前台首页相关API服务
import {request} from '../../core/request';

// 基础URL
const INDEX_BASE_URL = '/index';

/**
 * 获取首页轮播图
 * @returns {Promise} - 轮播图数据
 */
export const getBannerList = () => {
    return request({
        url: `${INDEX_BASE_URL}/banner`,
        method: 'GET'
    });
};

/**
 * 获取文章列表
 * @param {Object} params - 查询参数 {pageNum, pageSize, articleType, categoryId, tagId, keyword}
 * @returns {Promise} - 文章列表
 */
export const getIndexArticleList = (params) => {
    // 将前端的type参数转换为后端需要的articleType
    if (params && params.type) {
        params.articleType = params.type;
        delete params.type;
    }
    return request({
        url: `${INDEX_BASE_URL}/articleList`,
        method: 'GET',
        params
    });
};

/**
 * 获取最新文章列表
 * @param {Number} limit - 限制数量
 * @returns {Promise} - 最新文章列表
 */
export const getLatestArticles = (limit) => {
    return request({
        url: `${INDEX_BASE_URL}/latest`,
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
        url: `${INDEX_BASE_URL}/hot`,
        method: 'GET',
        params: {limit}
    });
};

/**
 * 获取首页所有分类
 * @returns {Promise} - 分类列表
 */
export const getAllCategories = () => {
    return request({
        url: `${INDEX_BASE_URL}/categories`,
        method: 'GET'
    });
};

/**
 * 获取首页所有标签
 * @returns {Promise} - 标签列表
 */
export const getAllTags = () => {
    return request({
        url: `${INDEX_BASE_URL}/tags`,
        method: 'GET'
    });
};

/**
 * 首页搜索文章功能
 * @param {Object} params - 搜索参数 {keyword, pageNum, pageSize}
 * @returns {Promise} - 搜索结果
 */
export const searchIndexArticles = (params) => {
    return request({
        url: `${INDEX_BASE_URL}/search`,
        method: 'GET',
        params
    });
};

// 前台文章相关API集合
export const indexApi = {
    getBannerList,
    getIndexArticleList,
    getLatestArticles,
    getHotArticles,
    searchIndexArticles,
    getAllCategories,
    getAllTags

};

// 默认导出
export default indexApi;