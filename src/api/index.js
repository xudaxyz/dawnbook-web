// 导入前台API
import frontArticleApi from './services/front/article.js';
import frontCategoryApi from './services/front/category.js';
import frontTagApi from './services/front/tag.js';
import frontUserApi from './services/front/user.js';
import frontCommentApi from './services/front/comment.js';
import frontNotificationApi from './services/front/notification.js';
import frontArticleLikeApi from './services/front/article-like.js';
import frontArticleCollectionApi from './services/front/article-collection.js';
import frontArticleShareApi from './services/front/article-share.js';
import frontAuthApi from './services/front/auth.js';
import frontIndexApi from './services/front/index.js';
import frontArticleReportApi from './services/front/article-report.js';

// 导入后台API
import adminArticleApi from './services/admin/admin-article.js';
import adminCategoryApi from './services/admin/admin-category.js';
import adminTagApi from './services/admin/admin-tag.js';
import adminUserApi from './services/admin/admin-user.js';
import adminAuthApi from './services/admin/admin-auth.js';
import adminCommentApi from './services/admin/admin-comment.js';
import adminDashboardApi from './services/admin/admin-dashboard.js';


// 导入通用API
import commonAuthApi from './services/common/auth.js';
import commonFileApi from './services/common/file.js';

const articleApi = {
    ...frontArticleApi,
    ...adminArticleApi
};
const categoryApi = {
    ...frontCategoryApi,
    ...adminCategoryApi
};
const tagApi = {
    ...frontTagApi,
    ...adminTagApi
};

const userApi = {
    ...frontUserApi,
    ...adminUserApi
};
const commentApi = {
    ...frontCommentApi,
    ...adminCommentApi
};
const notificationApi = frontNotificationApi;
const articleLikeApi = frontArticleLikeApi;
const articleCollectionApi = frontArticleCollectionApi;
const articleReportApi = frontArticleReportApi;
const articleShareApi = frontArticleShareApi;
const authApi = {
    ...frontAuthApi,
    ...adminAuthApi,
    ...commonAuthApi
};
const indexApi = frontIndexApi;

// 后台仪表盘API
const dashboardApi = {
    ...adminDashboardApi
};

const fileApi = commonFileApi;

export {
    indexApi,
    articleApi,
    articleLikeApi,
    authApi,
    categoryApi,
    commentApi,
    dashboardApi,
    fileApi,
    notificationApi,
    tagApi,
    userApi,
    articleCollectionApi,
    articleShareApi,
    articleReportApi
};

// 默认导出所有API
export default {
    indexApi,
    articleApi,
    articleLikeApi,
    articleCollectionApi,
    articleShareApi,
    authApi,
    categoryApi,
    commentApi,
    dashboardApi,
    fileApi,
    notificationApi,
    tagApi,
    userApi,
    articleReportApi
};