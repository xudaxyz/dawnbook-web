// 前台文章举报相关API服务
import {request} from '../../core/request';

// 基础URL
const BASE_URL = '/reports';

/**
 * 提交文章举报
 * @param {Number|String} articleId - 文章ID
 * @param {Number} reportReason - 举报原因
 * @param {String} reportDescription - 举报描述
 * @returns {Promise} - 举报结果
 */
export const submitReport = (articleId, reportReason, reportDescription) => {
    return request({
        url: `${BASE_URL}/article/${articleId}`,
        method: 'POST',
        params: {
            reportReason,
            reportDescription
        }
    });
};

/**
 * 获取用户举报历史记录
 * @param {Number} page - 页码
 * @param {Number} pageSize - 每页条数
 * @returns {Promise} - 举报历史列表
 */
export const getUserReportHistory = (page = 1, pageSize = 10) => {
    return request({
        url: `${BASE_URL}/user/history`,
        method: 'GET',
        params: {
            page,
            pageSize
        }
    });
};

// 前台文章举报相关API集合
export const articleReportApi = {
    submitReport,
    getUserReportHistory
};

// 默认导出
export default articleReportApi;
