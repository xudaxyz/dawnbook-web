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

// 前台文章举报相关API集合
export const articleReportApi = {
    submitReport
};

// 默认导出
export default articleReportApi;
