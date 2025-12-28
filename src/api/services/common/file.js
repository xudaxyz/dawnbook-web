// 通用文件上传相关API服务
import { request } from '../../core/request';

/**
 * 上传通用文件
 * @param {File} file - 要上传的文件对象
 * @returns {Promise} - 上传结果
 */
export const uploadFile = (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return request({
        url: '/file/upload',
        method: 'POST',
        data: formData,
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
};

// 文件上传相关API集合
export const fileApi = {
    uploadFile
};

// 默认导出
export default fileApi;