// 后台标签相关API服务
import { request } from '../../core/request';

const ADMIN_BASE_URL = '/admin/tag';

/**
 * 获取所有标签列表(后台)
 * @param {Number} pageNum - 页码, 默认1
 * @param {Number} pageSize - 每页数量, 默认10
 * @returns {Promise} - 标签列表
 */
export const getAdminTags = (pageNum = 1, pageSize = 10) => {
    return request({
        url: `${ADMIN_BASE_URL}`,
        method: 'GET',
        params: {
            pageNum,
            pageSize
        }
    });
};

/**
 * 创建标签
 * @param {Object} tag - 标签数据
 * @returns {Promise} - 创建结果
 */
export const createTag = (tag) => {
    return request({
        url: `${ADMIN_BASE_URL}`,
        method: 'POST',
        data: tag
    });
};

/**
 * 更新标签
 * @param {Number|String} id - 标签ID
 * @param {Object} tag - 标签数据
 * @returns {Promise} - 更新结果
 */
export const updateTag = (id, tag) => {
    return request({
        url: `${ADMIN_BASE_URL}/${id}`,
        method: 'PUT',
        data: tag
    });
};

export const updateTagStatus = (id, status) => {
    return request({
        url: `${ADMIN_BASE_URL}/update/${id}/status`,
        method: 'PUT',
        params: { status }
    });
};


/**
 * 删除标签
 * @param {Number|String} id - 标签ID
 * @returns {Promise} - 删除结果
 */
export const deleteTag = (id) => {
    return request({
        url: `${ADMIN_BASE_URL}/delete/${id}`,
        method: 'POST'
    });
};

/**
 * 彻底删除标签
 * @param {Number|String} id - 标签ID
 * @returns {Promise} - 删除结果
 */
export const permanentDeleteTag = (id) => {
    return request({
        url: `${ADMIN_BASE_URL}/permanent/delete/${id}`,
        method: 'POST'
    });
};

/**
 * 恢复已删除标签
 * @param id 标签id
 * @returns 恢复结果
 */
export const restoreTag = (id) => {
    return request({
        url: `${ADMIN_BASE_URL}/restore/${id}`,
        method: 'POST'
    });
};

// 后台标签相关API集合
export const adminTagApi = {
    getAdminTags,
    createTag,
    updateTag,
    updateTagStatus,
    deleteTag,
    restoreTag,
    permanentDeleteTag
};

// 默认导出
export default adminTagApi;