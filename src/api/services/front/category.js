// 前台分类相关API服务
import { request } from '../../core/request';

/**
 * 获取分类列表(前台)
 * @returns {Promise} - 分类列表
 */
export const getAllCategories = () => {
    return request({
        url: '/category',
        method: 'GET'
    });
};

// 前台分类相关API集合
export const categoryApi = {
    getAllCategories
};

// 默认导出
export default categoryApi;