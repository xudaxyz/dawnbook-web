// 后台认证相关API服务
import { request } from '../../core/request';

/**
 * 管理员登录
 * @param {Object} data - 登录数据, username字段可以是用户名或邮箱
 * @returns {Promise} - 登录结果
 */
export const adminLogin = (data) => {
    return request({
        url: '/admin/auth/login',
        method: 'POST',
        data: {
            ...data,
            role: 'admin' // 添加管理员角色标识
        }
    });
};

// 后台认证相关API集合
export const authApi = {
    adminLogin
};

// 默认导出
export default authApi;