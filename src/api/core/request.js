// API请求核心配置
import axios from 'axios';
import {ElMessage} from 'element-plus';

// 标记是否正在刷新token
let isRefreshing = false;
// 存储等待刷新token的请求队列
let refreshSubscribers = [];

// 将刷新token后, 需要重新执行的请求添加到队列
function addRefreshSubscriber(callback) {
    refreshSubscribers.push(callback);
}

// 刷新token后, 执行所有等待的请求
function onTokenRefreshed(newToken) {
    refreshSubscribers.forEach(callback => callback(newToken));
    refreshSubscribers = [];
}

// 创建一个 axios 实例
const service = axios.create({
    // 基础URL, 与vite.config.js中的代理配置保持一致
    baseURL: '/api',
    // 请求超时时间
    timeout: 15000,
    // 允许携带凭证(如cookies)
    withCredentials: true,
    // 自定义响应状态码处理范围
    validateStatus: function (status) {
        // 将200-299状态码视为成功
        return status >= 200 && status < 300;
    }
});

// 请求拦截器 (Request Interceptor)
service.interceptors.request.use(
    config => {
        // 如果是FormData类型, 不要设置Content-Type, 让浏览器自动处理
        if (!(config.data instanceof FormData)) {
            config.headers['Content-Type'] = config.headers['Content-Type'] || 'application/json';
        }

        // 获取AccessToken并添加到请求头
        let accessToken = sessionStorage.getItem('accessToken');

        // 检查是否是后台API请求
        if (config.url.startsWith('/admin') && !accessToken) {
            accessToken = sessionStorage.getItem('adminAccessToken');
        }

        if (accessToken) {
            config.headers['Authorization'] = `Bearer ${accessToken}`;
        }

        // 添加时间戳防止缓存
        if (config.method === 'get' && config.params) {
            config.params._t = Date.now();
        }

        return config;
    },
    error => {
        return Promise.reject(error);
    }
);


// 响应拦截器 (Response Interceptor)
service.interceptors.response.use(
    // 处理成功响应
    response => {
        const res = response.data;

        // 根据后端约定处理响应
        // 格式: { code: 数字, message: 字符串, data: 对象 }
        if (res.code !== undefined) {
            if (res.code === 200) {
                // 请求成功, 返回完整的响应对象, 包含code、message和data
                return res;
            } else {
                // 直接返回完整的响应对象, 包含code和message, 让组件自行处理
                return Promise.reject(res);
            }
        } else {
            // 直接返回数据(如果不是标准格式)
            return res;
        }
    },
    // 处理错误响应
    async error => {
        const originalRequest = error.config;

        // 首先检查是否有后端返回的业务错误码
        if (error.response && error.response.data) {
            const errorData = error.response.data;
            // 如果是业务错误(有code字段), 则直接返回, 让调用方处理
            if (errorData.code !== undefined) {
                // 登录接口的用户名密码错误, 直接返回错误信息
                if (originalRequest.url === '/auth/login' || originalRequest.url === '/auth/login-email') {
                    return Promise.reject(errorData);
                }
                // 其他接口的业务错误, 直接返回
                return Promise.reject(errorData);
            }
        }

        if (error.response && error.response.status === 401) {
            const errorData = error.response.data;
            if (errorData && (errorData.message === 'AccessToken expired' || errorData.message === 'Token expired')) {
                if (isRefreshing) {
                    return new Promise(resolve => {
                        addRefreshSubscriber(newToken => {
                            originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
                            resolve(service(originalRequest));
                        });
                    });
                }

                isRefreshing = true;

                try {
                    const {refreshToken} = await import('../services/common/auth.js');

                    const refreshResponse = await refreshToken('');
                    if (refreshResponse.code === 200) {
                        const newAccessToken = refreshResponse.data.accessToken;

                        sessionStorage.setItem('accessToken', newAccessToken);

                        onTokenRefreshed(newAccessToken);

                        originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;
                        return service(originalRequest);
                    } else {
                        localStorage.removeItem('refreshToken');
                        sessionStorage.removeItem('accessToken');
                        sessionStorage.removeItem('userInfo');
                        ElMessage.error('登录已过期, 请重新登录');

                        return Promise.reject(new Error('登录已过期, 请重新登录'));
                    }
                } catch (refreshError) {
                    localStorage.removeItem('refreshToken');
                    sessionStorage.removeItem('accessToken');
                    sessionStorage.removeItem('userInfo');

                    ElMessage.error('登录已过期, 请重新登录');

                    return Promise.reject(new Error('登录已过期, 请重新登录'));
                } finally {
                    isRefreshing = false;
                }
            } else if (errorData && errorData.message) {
                // 其他401错误, 带有具体错误信息
                return Promise.reject(errorData);
            } else {
                // 其他401错误(如token无效、未登录等)
                ElMessage.error('登录出错了, 请重新登录!!!');
                localStorage.removeItem('refreshToken');
                sessionStorage.removeItem('accessToken');
                sessionStorage.removeItem('userInfo');
            }
        } else {
            let errorMessage = '请求失败, 请稍后重试';
            if (error.response) {
                const {data, status} = error.response;

                if (data && data.message) {
                    errorMessage = data.message;
                } else {
                    errorMessage = `请求失败 (${status})`;
                }
            } else if (error.request) {
                errorMessage = error.message;
            }

            error.message = errorMessage;
        }

        return Promise.reject(error);
    }
);

// 导出axios实例
export const request = service;