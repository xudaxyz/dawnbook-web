// 前台标签相关API服务
import { request } from '../../core/request';

/**
 * 获取所有标签列表(前台)
 * @returns {Promise} - 标签列表
 */
export const getAllTags = () => {
    return request({
        url: '/tag/all',
        method: 'GET'
    });
};

// 前台标签相关API集合
export const tagApi = {
    getAllTags
};

// 默认导出
export default tagApi;