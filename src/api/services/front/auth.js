// 前台认证相关API服务
import { request } from '../../core/request';

/**
 * 用户注册
 * @param {Object} data - 注册数据
 * @returns {Promise} - 注册结果
 */
export const register = (data) => {
    return request({
        url: '/auth/register',
        method: 'POST',
        data
    });
};

/**
 * 用户登录
 * @param {Object} data - 登录数据, username字段可以是用户名或邮箱
 * @returns {Promise} - 登录结果
 */
export const userLogin = (data) => {
    return request({
        url: '/auth/login',
        method: 'POST',
        data: {
            ...data,
            role: 'user' // 添加普通用户角色标识
        }
    });
};

/**
 * 通过邮箱验证码登录
 * @param {Object} data - 邮箱验证码登录数据
 * @returns {Promise} - 登录结果
 */
export const loginByEmailCaptcha = (data) => {
    return request({
        url: '/auth/login-email',
        method: 'POST',
        data
    });
};

/**
 * 获取用户信息
 * @param {Number|String} userId - 用户ID
 * @returns {Promise} - 用户信息
 */
export const getUserById = (userId) => {
    return request({
        url: `/users/author/${userId}`,
        method: 'GET'
    });
};

/**
 * 重置密码
 * @param {Object} data - 重置密码数据
 * @returns {Promise} - 重置结果
 */
export const resetPassword = (data) => {
    return request({
        url: '/auth/resetPassword',
        method: 'POST',
        data
    });
};

// 前台认证相关API集合
export const authApi = {
    register,
    userLogin,
    loginByEmailCaptcha,
    getUserById,
    resetPassword
};

// 默认导出
export default authApi;