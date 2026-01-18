// 后台举报管理相关API服务
import {request} from '../../core/request';

// 基础URL
const BASE_URL = '/admin/reports';

/**
 * 获取举报列表
 * @param {Object} params - 查询参数
 * @returns {Promise} - 举报列表
 */
export const getReportList = (params) => {
    return request({
        url: BASE_URL,
        method: 'GET',
        params
    });
};

/**
 * 获取举报详情
 * @param {Number|String} id - 举报ID
 * @returns {Promise} - 举报详情
 */
export const getReportDetail = (id) => {
    return request({
        url: `${BASE_URL}/${id}`,
        method: 'GET'
    });
};

/**
 * 处理举报
 * @param {Object} data - 处理信息
 * @returns {Promise} - 处理结果
 */
export const handleReport = (data) => {
    return request({
        url: `${BASE_URL}/handle`,
        method: 'PUT',
        data
    });
};

/**
 * 忽略举报
 * @param {Number|String} id - 举报ID
 * @param {Number|String} handlerId - 处理人ID
 * @returns {Promise} - 处理结果
 */
export const ignoreReport = (id, handlerId) => {
    return request({
        url: `${BASE_URL}/ignore/${id}`,
        method: 'PUT',
        params: {
            handlerId
        }
    });
};

/**
 * 删除举报
 * @param {Number|String} id - 举报ID
 * @returns {Promise} - 删除结果
 */
export const deleteReport = (id) => {
    return request({
        url: `${BASE_URL}/${id}`,
        method: 'DELETE'
    });
};

/**
 * 批量处理举报
 * @param {Object} params - 批量处理参数
 * @returns {Promise} - 处理结果
 */
export const batchHandleReports = (params) => {
    return request({
        url: `${BASE_URL}/batch/handle`,
        method: 'PUT',
        params
    });
};

/**
 * 批量忽略举报
 * @param {Object} params - 批量忽略参数
 * @returns {Promise} - 处理结果
 */
export const batchIgnoreReports = (params) => {
    return request({
        url: `${BASE_URL}/batch/ignore`,
        method: 'PUT',
        params
    });
};

/**
 * 批量删除举报
 * @param {Object} params - 批量删除参数
 * @returns {Promise} - 删除结果
 */
export const batchDeleteReports = (params) => {
    return request({
        url: `${BASE_URL}/batch`,
        method: 'DELETE',
        params
    });
};

/**
 * 获取举报统计数据 (按时间) 
 * @param {Object} params - 查询参数
 * @returns {Promise} - 举报统计数据
 */
export const getReportStats = (params) => {
    return request({
        url: `${BASE_URL}/stats`,
        method: 'GET',
        params
    });
};

/**
 * 获取举报总数统计
 * @returns {Promise} - 举报总数统计
 */
export const getReportTotalStats = () => {
    return request({
        url: `${BASE_URL}/stats/total`,
        method: 'GET'
    });
};

/**
 * 获取按原因统计的举报数据
 * @returns {Promise} - 按原因统计的举报数据
 */
export const getReportStatsByReason = () => {
    return request({
        url: `${BASE_URL}/stats/reason`,
        method: 'GET'
    });
};

/**
 * 获取按状态统计的举报数据
 * @returns {Promise} - 按状态统计的举报数据
 */
export const getReportStatsByStatus = () => {
    return request({
        url: `${BASE_URL}/stats/status`,
        method: 'GET'
    });
};

// 后台举报管理相关API集合
export const reportApi = {
    getReportList,
    getReportDetail,
    handleReport,
    ignoreReport,
    deleteReport,
    batchHandleReports,
    batchIgnoreReports,
    batchDeleteReports,
    getReportStats,
    getReportTotalStats,
    getReportStatsByReason,
    getReportStatsByStatus
};

// 默认导出
export default reportApi;