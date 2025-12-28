// 后台用户相关API服务
import { request } from '../../core/request';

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
        params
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
        url: `${BASE_URL}/admin/users/${userId}`,
        method: 'DELETE'
    });
};

// 后台用户相关API集合
export const userApi = {
    getUsers,
    updateUserRole,
    updateUserStatus,
    deleteUser
};

// 默认导出
export default userApi;