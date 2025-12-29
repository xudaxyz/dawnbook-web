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
        const accessToken = sessionStorage.getItem('accessToken');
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
                // 业务错误处理 - 所有非200的code都视为错误
                const errorMessage = res.message || '请求失败';

                // 不在这里显示错误, 直接抛出异常让组件处理
                return Promise.reject(new Error(errorMessage));
            }
        } else {
            // 直接返回数据(如果不是标准格式)
            return res;
        }
    },
    // 处理错误响应
    async error => {
        const originalRequest = error.config;

        // 处理401错误 - Token过期或无效
        if (error.response && error.response.status === 401) {
            // 检查错误信息, 判断是否是AccessToken过期
            const errorData = error.response.data;
            if (errorData && (errorData.message === 'AccessToken expired' || errorData.message === 'Token expired')) {
                // 如果正在刷新token, 将当前请求加入队列等待
                if (isRefreshing) {
                    return new Promise(resolve => {
                        addRefreshSubscriber(newToken => {
                            originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
                            resolve(service(originalRequest));
                        });
                    });
                }

                // 标记开始刷新token
                isRefreshing = true;

                try {
                    // 动态导入refreshToken, 避免循环依赖
                    const {refreshToken} = await import('../services/common/auth.js');
                    
                    // 调用刷新token的API
                    const refreshResponse = await refreshToken();

                    if (refreshResponse.code === 200) {
                        // 刷新成功, 获取新的accessToken
                        const newAccessToken = refreshResponse.data.accessToken;

                        // 存储新的accessToken到sessionStorage
                        sessionStorage.setItem('accessToken', newAccessToken);

                        // 通知所有等待的请求使用新的token重试
                        onTokenRefreshed(newAccessToken);

                        // 更新当前请求的token并重新发送
                        originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;
                        return service(originalRequest);
                    } else {
                        // 刷新token失败, 清除本地存储的token
                        localStorage.removeItem('refreshToken');
                        sessionStorage.removeItem('accessToken');
                        sessionStorage.removeItem('userInfo');
                        ElMessage.error('登录已过期, 请重新登录');

                        return Promise.reject(new Error('登录已过期, 请重新登录'));
                    }
                } catch (refreshError) {
                    // 刷新token过程中发生错误
                    localStorage.removeItem('refreshToken');
                    sessionStorage.removeItem('accessToken');
                    sessionStorage.removeItem('userInfo');

                    ElMessage.error('登录已过期, 请重新登录');

                    return Promise.reject(new Error('登录已过期, 请重新登录'));
                } finally {
                    // 标记刷新token完成
                    isRefreshing = false;
                }
            } else {
                // 其他401错误(如token无效、未登录等)
                localStorage.removeItem('refreshToken');
                sessionStorage.removeItem('accessToken');
                sessionStorage.removeItem('userInfo');
                ElMessage.error('请重新登录');
            }
        } else {
            // 处理其他网络错误
            let errorMessage = '请求失败, 请稍后重试';
            if (error.response) {
                const {data, status} = error.response;

                // 优先使用后端返回的错误消息
                if (data && data.message) {
                    errorMessage = data.message;
                }
                // 兜底错误消息
                else {
                    errorMessage = `请求失败 (${status})`;
                }
            } else if (error.request) {
                // 请求已发送但没有收到响应
                errorMessage = '网络连接失败, 请检查网络';
            }

            // 确保错误对象包含有意义的错误消息
            error.message = errorMessage;
        }

        // 抛出异常让组件处理
        return Promise.reject(error);
    }
);

// 导出axios实例
export const request = service;