// 前台通知相关API服务
import { request } from '../../core/request';

// 基础URL
const BASE_URL = '/notification';

/**
 * 获取当前用户通知列表
 * @param {Number} page - 页码, 默认1
 * @param {Number} pageSize - 每页数量, 默认10
 * @returns {Promise} - 通知列表
 */
export const getMyNotifications = (page = 1, pageSize = 10) => {
    return request({
        url: BASE_URL,
        method: 'GET',
        params: {
            page,
            pageSize
        }
    });
};

/**
 * 获取当前用户未读通知数量
 * @returns {Promise} - 未读通知数量
 */
export const getUnreadCount = () => {
    return request({
        url: `${BASE_URL}/unreadCount`,
        method: 'GET'
    });
};

/**
 * 标记通知为已读
 * @param {Number|String} id - 通知ID
 * @returns {Promise} - 标记结果
 */
export const markAsRead = (id) => {
    return request({
        url: `${BASE_URL}/${id}/read`,
        method: 'PUT'
    });
};

/**
 * 将所有通知标记为已读
 * @returns {Promise} - 标记结果
 */
export const markAllAsRead = () => {
    return request({
        url: `${BASE_URL}/read-all`,
        method: 'PUT'
    });
};

/**
 * 删除通知
 * @param {Number|String} id - 通知ID
 * @returns {Promise} - 删除结果
 */
export const deleteNotification = (id) => {
    return request({
        url: `${BASE_URL}/${id}`,
        method: 'DELETE'
    });
};

/**
 * 批量删除通知
 * @param {Array} ids - 通知ID数组
 * @returns {Promise} - 批量删除结果
 */
export const batchDeleteNotifications = (ids) => {
    return request({
        url: `${BASE_URL}/batch`,
        method: 'DELETE',
        data: ids
    });
};

// 通知相关API集合
export const notificationApi = {
    getMyNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    batchDeleteNotifications
};

// 默认导出
export default notificationApi;