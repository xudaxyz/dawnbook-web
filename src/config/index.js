// 应用配置文件
// 可通过修改此文件中的配置来控制应用行为

const config = {
  // 数据来源配置
  dataSource: {
    // API配置
    api: {
      baseUrl: '/api',
      timeout: 10000 // 10秒超时
    }
  },
  
  // 分页配置
  pagination: {
    defaultPageSize: 10,
    pageSizes: [10, 20, 50, 100]
  },
  
  // 热门文章配置
  hotArticles: {
    maxCount: 10 // 最多显示的热门文章数量
  },
  
  // 标签云配置
  tagCloud: {
    maxCount: 30, // 最多显示的标签数量
    minSize: 12,  // 最小字体大小
    maxSize: 24   // 最大字体大小
  }
};

export default config;