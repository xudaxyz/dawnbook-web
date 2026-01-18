<template>
  <MainLayout>
    <!-- 左侧边栏 - 文章分类 -->
    <template #left-sidebar>
      <CategoryList
          :categories="categories"
          :total-article-count="totalArticles"
          @category-selected="handleCategorySelected"
      />
      <!-- 搜索历史 -->
      <div class="search-history" v-if="searchHistory.length > 0">
        <h3 class="section-title">搜索历史</h3>
        <div class="history-tags">
          <el-tag
              v-for="(history, index) in searchHistory"
              :key="index"
              size="small"
              effect="light"
              closable
              @click="handleSearch(history)"
              @close="removeSearchHistory(index)"
          >
            {{ history }}
          </el-tag>
        </div>
        <el-button
            type="text"
            size="small"
            class="clear-history"
            @click="clearSearchHistory"
        >
          清空历史记录
        </el-button>
      </div>
    </template>

    <!-- 中间内容 - 轮播图和文章列表 -->
    <div class="content-wrapper" v-loading="loading" element-loading-text="加载中..">
      <!-- 轮播图-->
      <el-carousel v-if="!searchQuery && bannerArticles.length > 0" height="300px" :interval="5000" arrow="hover"
                   indicator-position="outside">
        <el-carousel-item v-for="article in bannerArticles" :key="article.id">
          <div class="banner-item" @click="handleArticleClick(article)">
            <img v-lazy="article.coverImage" :alt="article.title" class="banner-image" src=""/>
            <div class="banner-content">
              <h3 class="banner-title">{{ article.title }}</h3>
              <p class="banner-summary">{{ article.summary }}</p>
              <div class="banner-meta">
                <router-link :to="`/user/${article.userId || article.id}`" class="banner-author">{{ article.username }}</router-link>
                <span class="banner-date">{{ formatDate(article.publishTime) }}</span>
                <span class="banner-views">{{ article.viewCount }} 阅读</span>
              </div>
            </div>
          </div>
        </el-carousel-item>
      </el-carousel>

      <div v-if="searchQuery" class="search-header">
        <h2 class="search-result-title">
          "{{ searchQuery }}" 的搜索结果(共{{ totalArticles }} 篇)"
        </h2>
        <el-button
            type="primary"
            size="small"
            @click="goBack"
        >
          返回首页
        </el-button>
      </div>
      <ArticleList
          :articles="articles"
          :total="totalArticles"
          :current-page="currentPage"
          :page-size="pageSize"
          :search-query="searchQuery"
          @page-change="handlePageChange"
          @size-change="handleSizeChange"
          @like="handleLike"
          @collect="handleCollect"
          @share="handleShare"
      />
    </div>

    <!-- 右侧边栏：最新文章和标签云-->
    <template #right-sidebar>
      <LatestArticles
          :articles="latestArticles"
          :limit="10"
          @article-click="handleArticleClick"
      />
      <TagCloud
          :tags="tags"
          :dynamic-size="true"
          :random-color="true"
          @tag-click="handleTagClick"
      />
    </template>
  </MainLayout>
</template>

<script setup>
import {onMounted, ref, watch} from 'vue';
import {useRoute} from 'vue-router';
import MainLayout from '../../components/layout/MainLayout.vue';
import CategoryList from '../../components/article/CategoryList.vue';
import ArticleList from '../../components/article/ArticleList.vue';
import LatestArticles from '../../components/article/LatestArticles.vue';
import TagCloud from '../../components/article/TagCloud.vue';
import {ElMessage} from "element-plus";
import {indexApi, articleApi} from '@/api/index.js';
import config from '../../config/index.js';
import router from "@/router/index.js";
import {formatDate} from "@/utils/date/index.js";

// 路由实例
const route = useRoute();

// 状态数据
const categories = ref([]);
const tags = ref([]);
const articles = ref([]);
const bannerArticles = ref([]);
const latestArticles = ref([]);
const loading = ref(false);
const currentCategory = ref(0);
const currentPage = ref(1);
const pageSize = ref(config.pagination.defaultPageSize);
const totalArticles = ref(0); // 文章总数
const searchQuery = ref('');
const searchHistory = ref([]); // 搜索历史
const MAX_HISTORY_ITEMS = 10; // 最大历史记录数


// 从localStorage读取搜索历史
const loadSearchHistory = () => {
  try {
    const history = localStorage.getItem('searchHistory');
    if (history) {
      searchHistory.value = JSON.parse(history);
    }
  } catch (error) {
    searchHistory.value = [];
  }
};

// 保存搜索历史到localStorage
const saveSearchHistory = () => {
  try {
    localStorage.setItem('searchHistory', JSON.stringify(searchHistory.value));
  } catch (error) {

  }
};

// 添加搜索历史
const addSearchHistory = (keyword) => {
  if (!keyword.trim()) return;

  // 去重: 如果已存在, 先删除再添加到最前面
  const index = searchHistory.value.indexOf(keyword);
  if (index > -1) {
    searchHistory.value.splice(index, 1);
  }

  // 添加到最前面
  searchHistory.value.unshift(keyword);

  // 限制最大数量
  if (searchHistory.value.length > MAX_HISTORY_ITEMS) {
    searchHistory.value = searchHistory.value.slice(0, MAX_HISTORY_ITEMS);
  }

  // 保存到localStorage
  saveSearchHistory();
};

// 删除搜索历史
const removeSearchHistory = (index) => {
  searchHistory.value.splice(index, 1);
  saveSearchHistory();
};

// 清空搜索历史
const clearSearchHistory = () => {
  searchHistory.value = [];
  saveSearchHistory();
};

// 返回首页
const goBack = () => {
  searchQuery.value = '';
  router.push('/index?type=recommend');
};

// 加载数据函数
const loadData = async () => {
  loading.value = true;

  const params = {
    pageNum: currentPage.value,
    pageSize: pageSize.value
  }
  try {
    // 获取分类和标签
    const allCategories = await indexApi.getAllCategories()
    const allTags = await indexApi.getAllTags()
    
    // 获取推荐文章
    const articlesData = await indexApi.getIndexArticleList({
      ...params,
      articleType: 'recommend',
      statusList: [1, 2] // 1: 待审核, 2: 已发布
    });
    
    if (articlesData.code !== 200) {
      ElMessage.warning(articlesData.message)
    }
    categories.value = allCategories.data;
    tags.value = allTags.data;
    articles.value = articlesData.data.record || [];
    totalArticles.value = articlesData.data.total || 0; // 设置文章总数

    // 获取热门文章作为轮播图
    const bannerList = await indexApi.getBannerList();
    if (bannerList.code === 200) {
      // 取前5篇热门文章作为轮播图
      // bannerArticles.value = bannerList.data.slice(0, 5);
    }

    // 获取最新文章
    const result = await indexApi.getLatestArticles(5);
    if (result.code === 200) {
      latestArticles.value = result.data;
    }
  } catch (error) {
  } finally {
    loading.value = false;
  }
};

// 分类选择处理函数
const handleCategorySelected = async (category) => {
  currentCategory.value = category;
  currentPage.value = 1; // 重置到第一页
  loading.value = true;
  try {
    // 构建查询参数, 当category为0时不传递categoryId, 实现"全部分类"功能
    const queryParams = {
      pageNum: currentPage.value,
      pageSize: pageSize.value,
      statusList: [1, 2] // 1: 待审核, 2: 已发布
    };
    // 只有当category不为0时才添加categoryId参数
    if (category !== 0) {
      queryParams.categoryId = category;
    }
    const response = await articleApi.getArticleList(queryParams);
    if (response.code !== 200) {
      ElMessage.warning(response.message)
    }
    articles.value = response.data.record || [];
    totalArticles.value = response.data.total; // 设置文章总数
  } catch (error) {
    ElMessage.error('加载分类文章失败, 请稍后重试');
  } finally {
    loading.value = false;
  }
};

// 处理页码变化
const handlePageChange = (page) => {
  currentPage.value = page;
  // 根据当前状态重新加载数据
  if (searchQuery.value) {
    handleSearch(searchQuery.value);
  } else if (currentCategory.value) {
    handleCategorySelected(currentCategory.value);
  } else {
    loadData();
  }
};

// 处理每页大小变化
const handleSizeChange = (size) => {
  pageSize.value = size;
  currentPage.value = 1; // 重置到第一页
  if (searchQuery.value) {
    handleSearch(searchQuery.value);
  } else if (currentCategory.value) {
    handleCategorySelected(currentCategory.value);
  } else {
    loadData();
  }
};

// 处理点赞
const handleLike = async (articleId) => {
  try {
    const result = await articleApi.updateLikeCount(articleId, 1);
    if (result.code === 200) {
      // 更新本地文章的点赞数
      const article = articles.value.find(a => a.id === articleId);
      if (article) {
        article.isLiked = !article.isLiked;
        article.likeCount = result.data.likeCount || (article.likeCount || 0) + (article.isLiked ? 1 : -1);
      }
      ElMessage.success(result.message);
    }
  } catch (error) {
    ElMessage.error('点赞失败, 请稍后重试');
  }
};

// 处理收藏
const handleCollect = async (articleId) => {
  try {
    // 查找当前文章
    const article = articles.value.find(a => a.id === articleId);
    if (!article) {
      return;
    }

    // 切换收藏状态
    if (article.isCollected) {
      // 取消收藏
      await articleApi.updateCollectCount(articleId, -1);
      article.isCollected = false;
      if (article.collectCount) {
        article.collectCount--;
      }
      ElMessage.success('取消收藏成功');
    } else {
      // 收藏文章
      await articleApi.updateCollectCount(articleId, 1);
      article.isCollected = true;
      article.collectCount = (article.collectCount || 0) + 1;
      ElMessage.success('收藏成功');
    }
  } catch (error) {
    ElMessage.error('收藏操作失败, 请稍后重试');
  }
};

// 分享处理
const handleShare = async (articleId) => {
  try {
    // 调用API更新分享文章
    await articleApi.updateShareCount(articleId, 1);

    // 更新本地文章的分享数
    const article = articles.value.find(a => a.id === articleId);
    if (article) {
      article.shareCount = (article.shareCount || 0) + 1;
    }
    // 实现复制链接功能
    const articleUrl = `${window.location.origin}/article/${articleId}`;
    await navigator.clipboard.writeText(articleUrl);
    ElMessage.success('分享成功, 链接已复制到剪贴板');
  } catch (error) {
    ElMessage.error('分享失败, 请稍后重试');
  }
};

// 文章点击处理
const handleArticleClick = (article) => {
  router.push(`/article/${article.id}`);
};

// 搜索处理函数
const handleSearch = async (keyword) => {
  if (!keyword.trim()) return;

  // 更新搜索查询
  searchQuery.value = keyword;
  addSearchHistory(keyword);

  loading.value = true;
  try {
    const result = await articleApi.getArticleList({
      pageNum: currentPage.value,
      pageSize: pageSize.value,
      keyword: keyword,
      statusList: [1, 2] // 1: 待审核, 2: 已发布
    });
    if (result.code !== 200) {
      ElMessage.warning(result.message)
    }
    articles.value = result.data.record || [];
    totalArticles.value = result.data.total || result.data.total.length || 0;
    currentPage.value = 1;
  } catch (error) {
    ElMessage.error('搜索文章失败, 请稍后再试');
    console.log(error, '搜索文章失败, 请稍后再试');
  } finally {
    loading.value = false;
  }
};

// 标签点击处理
const handleTagClick = async (tag) => {
  await handleSearch(tag.name);
};

// 监听路由中的search参数变化
watch(() => route.query.search, (newSearch) => {
  if (newSearch) {
    searchQuery.value = newSearch;
    handleSearch(newSearch);
  } else {
    // 如果search参数为空, 重新加载首页数据
    loadData();
  }
});

// 组件挂载时加载数据
onMounted(() => {
  // 加载搜索历史
  loadSearchHistory();

  // 检查是否有初始搜索参数
  const initialSearch = route.query.search;
  if (initialSearch) {
    searchQuery.value = initialSearch;
    handleSearch(initialSearch);
  } else {
    // 加载数据
    loadData();
  }
});
</script>

<style scoped>

.logo h1 {
  margin: 0;
  font-size: 24px;
  color: #1890ff;
}

.main-nav ul {
  display: flex;
  list-style: none;
  margin: 0;
  padding: 0;
}

.main-nav li {
  margin-right: 20px;
}

.main-nav a {
  color: #333;
  text-decoration: none;
  font-size: 16px;
}

.main-nav a:hover {
  color: #1890ff;
}

.category-section h3 {
  margin-top: 0;
  margin-bottom: 16px;
  font-size: 18px;
  color: #333;
}

.category-section ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.category-section li {
  margin-bottom: 12px;
}

.category-section a {
  color: #666;
  text-decoration: none;
  transition: color 0.3s;
}

.category-section a:hover {
  color: #1890ff;
}

.section-title h2 {
  margin-top: 0;
  margin-bottom: 20px;
  font-size: 20px;
  color: #333;
}


.latest-articles h3, .tag-cloud h3, .section-title {
  margin-top: 0;
  margin-bottom: 16px;
  font-size: 18px;
  color: #333;
}

/* 搜索历史样式 */
.search-history {
  margin-top: 20px;
  padding: 15px;
  background-color: #f9f9f9;
  border-radius: 8px;
}

.history-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 10px;
}

.clear-history {
  font-size: 12px;
  color: #999;
  padding: 0;
  margin: 0;
}

.clear-history:hover {
  color: #ff4d4f;
}

.search-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #e8e8e8;
}

.search-result-title {
  margin: 0;
  font-size: 18px;
  color: #333;
  font-weight: 600;
}

.search-result-title span {
  color: #1890ff;
  font-weight: 700;
}

.latest-articles ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.latest-articles li {
  margin-bottom: 12px;
}

.latest-articles a {
  color: #666;
  text-decoration: none;
  transition: color 0.3s;
  font-size: 14px;
}

.latest-articles a:hover {
  color: #1890ff;
}

.el-carousel {
  margin-bottom: 20px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.el-carousel__item {
  position: relative;
  height: 300px;
  overflow: hidden;
}

.banner-item {
  position: relative;
  height: 100%;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.banner-item:hover {
  transform: scale(1.02);
}

.banner-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.banner-content {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 20px 30px;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.7), transparent);
  color: white;
}

.banner-title {
  margin: 0 0 10px;
  font-size: 24px;
  font-weight: 700;
  line-height: 1.3;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
  transition: all 0.3s ease;
}

.banner-summary {
  margin: 0 0 15px;
  font-size: 14px;
  line-height: 1.5;
  opacity: 0.9;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
  display: -webkit-box;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.banner-meta {
  display: flex;
  gap: 15px;
  font-size: 12px;
  opacity: 0.8;
  flex-wrap: wrap;
}

.banner-author, .banner-date, .banner-views {
  display: flex;
  align-items: center;
  gap: 5px;
}

/* 轮播图指示器样式 */
.el-carousel__indicators {
  bottom: 10px;
}

.el-carousel__indicator {
  background-color: rgba(255, 255, 255, 0.5);
  width: 12px;
  height: 12px;
  margin: 0 6px;
  border-radius: 50%;
  transition: all 0.3s ease;
}

.el-carousel__indicator.is-active {
  background-color: #1890ff;
  width: 30px;
  border-radius: 6px;
}

@media (max-width: 768px) {
  .el-carousel {
    height: 200px;
  }

  .banner-content {
    padding: 15px 20px;
  }

  .banner-title {
    font-size: 18px;
  }

  .banner-summary {
    font-size: 12px;
  }

  .banner-meta {
    gap: 10px;
    font-size: 10px;
  }
}
</style>
