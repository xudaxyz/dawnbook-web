// 后台仪表盘相关API服务
import { request } from '../../core/request';

// 基础URL
const ADMIN_BASE_URL = '/admin/dashboard';

/**
 * 获取仪表盘统计数据
 * @returns {Promise} - 仪表盘统计数据
 */
export const getDashboardStats = () => {
    return request({
        url: `${ADMIN_BASE_URL}/stats`,
        method: 'GET'
    });
};

// 后台仪表盘相关API集合
export const adminDashboardApi = {
    getDashboardStats
};

// 默认导出
export default adminDashboardApi;