// 后台评论相关API服务
import {request} from '../../core/request';

const ADMIN_BASE_URL = '/admin/comment';

/**
 * 获取评论列表(后台)
 * @param {Object} params - 查询参数
 * @returns {Promise} - 评论列表
 */
export const getAdminComments = (params) => {
    return request({
        url: `${ADMIN_BASE_URL}/all`,
        method: 'GET',
        params
    });
};

/**
 * 审核通过评论
 * @param {Number|String} id - 评论ID
 * @returns {Promise} - 审核结果
 */
export const approveComment = (id) => {
    return request({
        url: `${ADMIN_BASE_URL}/approve/${id}`,
        method: 'PUT'
    });
};

/**
 * 删除评论
 * @param {Number|String} id - 评论ID
 * @returns {Promise} - 删除结果
 */
export const deleteComment = (id) => {
    return request({
        url: `${ADMIN_BASE_URL}/delete/${id}`,
        method: 'POST'
    });
};

/**
 * 批量删除评论
 * @param {Array} ids - 评论ID数组
 * @returns {Promise} - 删除结果
 */
export const batchDeleteComments = (ids) => {
    return request({
        url: `${ADMIN_BASE_URL}/batch-delete`,
        method: 'POST',
        data: {ids}
    });
};

// 后台评论相关API集合
export const adminCommentApi = {
    getAdminComments,
    approveComment,
    deleteComment,
    batchDeleteComments
};

// 默认导出
export default adminCommentApi;