// 前台用户相关API服务
import { request } from '../../core/request';

// 基础URL
const BASE_URL = '/user';

/**
 * 获取当前用户信息
 * @returns {Promise} - 当前用户信息
 */
export const getCurrentUserInfo = () => {
    return request({
        url: `${BASE_URL}/me`,
        method: 'GET'
    });
};

/**
 * 根据用户id获取用户信息
 * @param id 用户id
 * @returns {Promise} 用户信息
 */
export const getUserInfo = (id) => {
    return request({
        url: `${BASE_URL}/${id}`,
        method: 'GET'
    });
};



/**
 * 更新用户资料
 * @param {Object} data - 用户资料数据
 * @returns {Promise} - 更新结果
 */
export const updateUserProfile = (data) => {
    // 确保avatar是字符串
    if (data.avatar && typeof data.avatar === 'object') {
        data.avatar = data.avatar.url || '';
    }
    return request({
        url: `${BASE_URL}/me/profile`,
        method: 'PUT',
        data
    });
};

/**
 * 更新用户密码
 * @param {Object} data - 密码更新数据
 * @returns {Promise} - 更新结果
 */
export const updatePassword = (data) => {
    return request({
        url: `${BASE_URL}/me/password`,
        method: 'PUT',
        data
    });
};

/**
 * 绑定手机号
 * @param {Object} data - 手机号绑定数据
 * @returns {Promise} - 绑定结果
 */
export const bindPhone = (data) => {
    return request({
        url: `${BASE_URL}/me/phone`,
        method: 'PUT',
        data
    });
};

/**
 * 更新用户头像
 * @param {Object} data - 头像更新数据
 * @returns {Promise} - 更新结果
 */
export const updateAvatar = (data) => {
    return request({
        url: `${BASE_URL}/me/avatar`,
        method: 'PUT',
        data
    });
};

/**
 * 关注用户
 * @param {Number|String} followingId - 被关注用户ID
 * @returns {Promise} - 关注结果
 */
export const followUser = (followingId) => {
    return request({
        url: `${BASE_URL}/follow/${followingId}`,
        method: 'POST'
    });
};

/**
 * 取消关注用户
 * @param {Number|String} followingId - 被取消关注用户ID
 * @returns {Promise} - 取消关注结果
 */
export const unfollowUser = (followingId) => {
    return request({
        url: `${BASE_URL}/follow/${followingId}`,
        method: 'DELETE'
    });
};

/**
 * 检查是否已关注用户
 * @param {Number|String} followingId - 被检查用户ID
 * @returns {Promise} - 关注状态
 */
export const checkFollowStatus = (followingId) => {
    return request({
        url: `${BASE_URL}/follow/${followingId}/status`,
        method: 'GET'
    });
};

/**
 * 获取用户关注数量
 * @param {Number|String} userId - 用户ID
 * @returns {Promise} - 关注数量
 */
export const getFollowingCount = (userId) => {
    return request({
        url: `${BASE_URL}/${userId}/following/count`,
        method: 'GET'
    });
};

/**
 * 获取用户粉丝数量
 * @param {Number|String} userId - 用户ID
 * @returns {Promise} - 粉丝数量
 */
export const getFollowerCount = (userId) => {
    return request({
        url: `${BASE_URL}/${userId}/followers/count`,
        method: 'GET'
    });
};

/**
 * 获取用户的关注列表
 * @param {Number|String} userId - 用户ID
 * @param {Number} page - 页码, 默认1
 * @param {Number} pageSize - 每页数量, 默认10
 * @returns {Promise} - 关注列表
 */
export const getFollowingList = (userId, page = 1, pageSize = 10) => {
    return request({
        url: `${BASE_URL}/${userId}/following`,
        method: 'GET',
        params: {
            page,
            pageSize
        }
    });
};

/**
 * 获取用户的粉丝列表
 * @param {Number|String} userId - 用户ID
 * @param {Number} page - 页码, 默认1
 * @param {Number} pageSize - 每页数量, 默认10
 * @returns {Promise} - 粉丝列表
 */
export const getFollowerList = (userId, page = 1, pageSize = 10) => {
    return request({
        url: `${BASE_URL}/${userId}/followers`,
        method: 'GET',
        params: {
            page,
            pageSize
        }
    });
};

// 用户相关API集合
export const userApi = {
    getCurrentUserInfo,
    getUserInfo,
    updateUserProfile,
    updatePassword,
    bindPhone,
    updateAvatar,
    followUser,
    unfollowUser,
    checkFollowStatus,
    getFollowingCount,
    getFollowerCount,
    getFollowingList,
    getFollowerList
};

// 默认导出
export default userApi;