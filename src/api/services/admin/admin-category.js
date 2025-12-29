// 后台分类相关API服务
import { request } from '../../core/request';

/**
 * 获取分类列表(后台)
 * @param {Number} pageNum - 页码, 默认1
 * @param {Number} pageSize - 每页数量, 默认10
 * @returns {Promise} - 分类列表
 */
export const getAdminCategories = (pageNum = 1, pageSize = 10) => {
    return request({
        url: '/admin/category',
        method: 'GET',
        params: {
            pageNum,
            pageSize
        }
    });
};

/**
 * 创建分类
 * @param {Object} category - 分类数据
 * @returns {Promise} - 创建结果
 */
export const createCategory = (category) => {
    return request({
        url: '/admin/category',
        method: 'POST',
        data: category
    });
};

/**
 * 更新分类
 * @param {Number|String} id - 分类ID
 * @param {Object} category - 分类数据
 * @returns {Promise} - 更新结果
 */
export const updateCategory = (id, category) => {
    return request({
        url: `/admin/category/${id}`,
        method: 'PUT',
        data: category
    });
};

/**
 * 删除分类
 * @param {Number|String} id - 分类ID
 * @returns {Promise} - 删除结果
 */
export const deleteCategory = (id) => {
    return request({
        url: `/admin/category/${id}`,
        method: 'DELETE'
    });
};

// 后台分类相关API集合
export const adminCategoryApi = {
    getAdminCategories,
    createCategory,
    updateCategory,
    deleteCategory
};

// 默认导出
export default adminCategoryApi;