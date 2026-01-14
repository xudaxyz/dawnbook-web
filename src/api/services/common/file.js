// 通用文件上传相关API服务
import { request } from '../../core/request';

/**
 * 上传通用文件
 * @param {File} file - 要上传的文件对象
 * @param {Function} [onProgress] - 上传进度回调函数
 * @returns {Promise} - 上传结果
 */
export const uploadFile = (file, onProgress) => {
    const formData = new FormData();
    formData.append('file', file);
    return request({
        url: '/file/upload',
        method: 'POST',
        data: formData,
        headers: {
            'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: (progressEvent) => {
            if (onProgress && progressEvent.total) {
                const progress = progressEvent.loaded / progressEvent.total;
                onProgress(progress);
            }
        }
    });
};

/**
 * 删除文件
 * @param {String} objectName - 要删除的文件对象名称
 * @returns {Promise} - 删除结果
 */
export const deleteFile = (objectName) => {
    // 从URL中提取对象名称（如果是完整URL）
    let fileName = objectName;
    if (fileName.includes('/')) {
        // 提取文件名部分
        const urlParts = fileName.split('/');
        // 获取最后一部分作为文件名
        fileName = urlParts[urlParts.length - 1];
    }
    return request({
        url: `/file/delete`,
        method: 'POST',
        params: { fileName }
    });
};

// 文件上传相关API集合
export const fileApi = {
    uploadFile,
    deleteFile
};

// 默认导出
export default fileApi;