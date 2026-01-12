// 认证相关API服务(前后台共用)
import { request } from '../../core/request';
import axios from 'axios';

/**
 * 获取验证码
 * @returns {Promise} - 验证码数据
 */
export const getCaptcha = () => {
    return request({
        url: '/auth/captcha',
        method: 'GET'
    });
};

/**
 * 发送邮箱验证码
 * @param {Object} data - 邮箱验证码请求数据
 * @returns {Promise} - 发送结果
 */
export const sendEmailVerificationCode = (data) => {
    return request({
        url: '/auth/send-email-code',
        method: 'POST',
        data
    });
};

/**
 * 刷新访问令牌
 * @param {string} refreshToken - 刷新令牌
 * @returns {Promise} - 刷新结果
 */
export const refreshToken = (refreshToken) => {
    if (!refreshToken) {
        // 如果没有提供refreshToken, 尝试获取用户的refreshToken
        refreshToken = localStorage.getItem('refreshToken') || sessionStorage.getItem('refreshToken');
        if (!refreshToken) {
            return Promise.reject(new Error('Refresh token is missing'));
        }
    }
    
    return axios({
        baseURL: '/api',
        url: `/auth/refresh`,
        method: 'POST',
        headers: {
            // 直接使用refreshToken进行认证, 放在Authorization头中
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${refreshToken}`
        },
        timeout: 15000,
        withCredentials: true
    }).then(response => response.data);
};

// 认证相关API集合
export const authApi = {
    getCaptcha,
    sendEmailVerificationCode,
    refreshToken
};

// 默认导出
export default authApi;