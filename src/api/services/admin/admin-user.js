// 后台用户相关API服务
import {request} from '../../core/request';

// 基础URL
const ADMIN_BASE_URL = '/admin/user';
const BASE_URL = '/user';

/**
 * 管理员获取用户列表
 * @param {Object} params - 查询参数
 * @returns {Promise} - 用户列表
 */
export const getUsers = (params) => {
    return request({
        url: `${ADMIN_BASE_URL}/all`,
        method: 'GET',
        params: params
    });
};

/**
 * 管理员更新用户角色
 * @param {Number|String} userId - 用户ID
 * @param {Object} data - 角色更新数据
 * @returns {Promise} - 更新结果
 */
export const updateUserRole = (userId, data) => {
    return request({
        url: `${ADMIN_BASE_URL}/${userId}/role`,
        method: 'PUT',
        data
    });
};

/**
 * 管理员更新用户状态
 * @param {Number|String} userId - 用户ID
 * @param {Object} data - 状态更新数据
 * @returns {Promise} - 更新结果
 */
export const updateUserStatus = (userId, data) => {
    return request({
        url: `${ADMIN_BASE_URL}/${userId}/status`,
        method: 'PUT',
        data
    });
};

/**
 * 管理员删除用户
 * @param {Number|String} userId - 用户ID
 * @returns {Promise} - 删除结果
 */
export const deleteUser = (userId) => {
    return request({
        url: `${ADMIN_BASE_URL}/${userId}`,
        method: 'DELETE'
    });
};

/**
 * 管理员重置用户密码
 * @param {Number|String} userId - 用户ID
 * @returns {Promise} - 重置结果
 */
export const resetUserPassword = (userId) => {
    return request({
        url: `${ADMIN_BASE_URL}/${userId}/password/reset`,
        method: 'PUT'
    });
};

/**
 * 获取用户详情
 * @param {Number|String} userId - 用户ID
 * @returns {Promise} - 用户详情
 */
export const getUserDetail = (userId) => {
    return request({
        url: `${ADMIN_BASE_URL}/${userId}/detail`,
        method: 'GET'
    });
};

/**
 * 更新用户信息
 * @param {Number|String} userId - 用户ID
 * @param {Object} data - 用户信息
 * @returns {Promise} - 更新结果
 */
export const updateUser = (userId, data) => {
    return request({
        url: `${ADMIN_BASE_URL}/${userId}/update`,
        method: 'PUT',
        data
    });
};

/**
 * 批量更新用户状态
 * @param {Array} userIds - 用户ID列表
 * @param {Number} status - 新状态
 * @returns {Promise} - 更新结果
 */
export const batchUpdateUserStatus = (userIds, status) => {
    return request({
        url: `${ADMIN_BASE_URL}/batch/status`,
        method: 'PUT',
        params: {
            userIds: userIds.join(','),
            status
        }
    });
};

/**
 * 批量删除用户
 * @param {Array} userIds - 用户ID列表
 * @returns {Promise} - 删除结果
 */
export const batchDeleteUsers = (userIds) => {
    return request({
        url: `${ADMIN_BASE_URL}/batch`,
        method: 'DELETE',
        params: {
            userIds: userIds.join(',')
        }
    });
};

// 后台用户相关API集合
export const userApi = {
    getUsers,
    updateUserRole,
    updateUserStatus,
    deleteUser,
    resetUserPassword,
    getUserDetail,
    updateUser,
    batchUpdateUserStatus,
    batchDeleteUsers
};

// 默认导出
export default userApi;