<template>
  <main class="article-stats-page">
    <div class="container">
      <h1 class="page-title">文章统计分析</h1>

      <!-- 统计时间范围选择 -->
      <div class="stats-header">
        <div class="date-range-selector">
          <el-select
              v-model="selectedDays"
              placeholder="选择时间范围"
              size="small"
              @change="fetchStats"
          >
            <el-option label="7天" :value="7"></el-option>
            <el-option label="15天" :value="15"></el-option>
            <el-option label="30天" :value="30"></el-option>
            <el-option label="90天" :value="90"></el-option>
          </el-select>
        </div>
      </div>

      <!-- 统计卡片区域 -->
      <div class="stats-cards">
        <div class="stat-card">
          <div class="stat-icon articles">
            <font-awesome-icon :icon="['fas', 'file-alt']"></font-awesome-icon>
          </div>
          <div class="stat-content">
            <h3 class="stat-title">总文章数</h3>
            <p class="stat-value">{{ overview.totalArticles || 0 }}</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon views">
            <font-awesome-icon :icon="['fas', 'eye']"></font-awesome-icon>
          </div>
          <div class="stat-content">
            <h3 class="stat-title">总浏览量</h3>
            <p class="stat-value">{{ overview.totalViews || 0 }}</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon likes">
            <font-awesome-icon :icon="['fas', 'heart']"></font-awesome-icon>
          </div>
          <div class="stat-content">
            <h3 class="stat-title">总点赞数</h3>
            <p class="stat-value">{{ overview.totalLikes || 0 }}</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon comments">
            <font-awesome-icon :icon="['fas', 'comment']"></font-awesome-icon>
          </div>
          <div class="stat-content">
            <h3 class="stat-title">总评论数</h3>
            <p class="stat-value">{{ overview.totalComments || 0 }}</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon collects">
            <font-awesome-icon :icon="['fas', 'bookmark']"></font-awesome-icon>
          </div>
          <div class="stat-content">
            <h3 class="stat-title">总收藏数</h3>
            <p class="stat-value">{{ overview.totalCollects || 0 }}</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon shares">
            <i class="fas fa-share"></i>
          </div>
          <div class="stat-content">
            <h3 class="stat-title">总转发数</h3>
            <p class="stat-value">{{ overview.totalShares || 0 }}</p>
          </div>
        </div>
      </div>

      <!-- 平均数据卡片 -->
      <div class="avg-stats-cards">
        <div class="stat-card">
          <div class="stat-content">
            <h3 class="stat-title">平均阅读数</h3>
            <p class="stat-value">{{ overview.avgViews || 0 }}</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-content">
            <h3 class="stat-title">平均点赞数</h3>
            <p class="stat-value">{{ overview.avgLikes || 0 }}</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-content">
            <h3 class="stat-title">平均评论数</h3>
            <p class="stat-value">{{ overview.avgComments || 0 }}</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-content">
            <h3 class="stat-title">平均收藏数</h3>
            <p class="stat-value">{{ overview.avgCollects || 0 }}</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-content">
            <h3 class="stat-title">平均转发数</h3>
            <p class="stat-value">{{ overview.avgShares || 0 }}</p>
          </div>
        </div>
      </div>

      <!-- 图表区域 -->
      <div class="charts-section">
        <!-- 文章发布趋势图-->
        <div class="chart-card">
          <h2 class="chart-title">文章发布趋势</h2>
          <div class="chart-container">
            <canvas ref="articleChart"></canvas>
          </div>
        </div>

        <!-- 浏览量和点赞数趋势图 -->
        <div class="chart-card">
          <h2 class="chart-title">浏览量与互动趋势</h2>
          <div class="chart-container">
            <canvas ref="interactionChart"></canvas>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup>
import {ref, onMounted, watch, onBeforeUnmount} from 'vue'
import {ElMessage} from 'element-plus'
import {articleApi} from '../../api/index'
import Chart from 'chart.js/auto'

// 响应式数据
const selectedDays = ref(30)
const stats = ref({overview: {}, trends: []})
const overview = ref({})
const trends = ref([])
const loading = ref(false)

// 图表引用
const articleChart = ref(null)
const interactionChart = ref(null)
let articleChartInstance = null
let interactionChartInstance = null

// 获取统计数据
const fetchStats = async () => {
  loading.value = true
  try {
    const response = await articleApi.getArticleStats(selectedDays.value)
    stats.value = response.data
    overview.value = stats.value.overview
    trends.value = stats.value.trends

    // 更新图表
    updateCharts()
  } catch (error) {
    ElMessage.error('获取统计数据失败')
    console.error('获取统计数据失败:', error)
  } finally {
    loading.value = false
  }
}

// 初始化图表
const initCharts = () => {
  if (articleChart.value && !articleChartInstance) {
    // 文章发布趋势图
    articleChartInstance = new Chart(articleChart.value, {
      type: 'line',
      data: {
        labels: [],
        datasets: [{
          label: '文章数量',
          data: [],
          backgroundColor: 'rgba(54, 162, 235, 0.2)',
          borderColor: 'rgba(54, 162, 235, 1)',
          borderWidth: 2,
          tension: 0.3,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top'
          }
        },
        scales: {
          y: {
            beginAtZero: true
          }
        }
      }
    })
  }

  if (interactionChart.value && !interactionChartInstance) {
    // 浏览量与互动趋势图
    interactionChartInstance = new Chart(interactionChart.value, {
      type: 'line',
      data: {
        labels: [],
        datasets: [{
          label: '浏览量',
          data: [],
          backgroundColor: 'rgba(255, 99, 132, 0.2)',
          borderColor: 'rgba(255, 99, 132, 1)',
          borderWidth: 2,
          tension: 0.3,
          fill: true
        }, {
          label: '点赞量',
          data: [],
          backgroundColor: 'rgba(255, 206, 86, 0.2)',
          borderColor: 'rgba(255, 206, 86, 1)',
          borderWidth: 2,
          tension: 0.3,
          fill: true
        }, {
          label: '评论量',
          data: [],
          backgroundColor: 'rgba(75, 192, 192, 0.2)',
          borderColor: 'rgba(75, 192, 192, 1)',
          borderWidth: 2,
          tension: 0.3,
          fill: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top'
          }
        },
        scales: {
          y: {
            beginAtZero: true
          }
        }
      }
    })
  }
}

// 更新图表数据
const updateCharts = () => {
  if (articleChartInstance && interactionChartInstance && trends.value.length > 0) {
    // 准备图表数据
    const dates = trends.value.map(item => item.date).reverse()
    const articleCounts = trends.value.map(item => item.articleCount).reverse()
    const viewCounts = trends.value.map(item => item.viewCount).reverse()
    const likeCounts = trends.value.map(item => item.likeCount).reverse()
    const commentCounts = trends.value.map(item => item.commentCount).reverse()

    // 更新文章发布趋势图
    articleChartInstance.data.labels = dates
    articleChartInstance.data.datasets[0].data = articleCounts
    articleChartInstance.update()

    // 更新浏览量与互动趋势图
    interactionChartInstance.data.labels = dates
    interactionChartInstance.data.datasets[0].data = viewCounts
    interactionChartInstance.data.datasets[1].data = likeCounts
    interactionChartInstance.data.datasets[2].data = commentCounts
    interactionChartInstance.update()
  }
}

// 监听趋势数据变化
watch(trends, () => {
  updateCharts()
}, {deep: true})

// 组件挂载时获取数据和初始化图表
onMounted(() => {
  fetchStats()
  initCharts()
})

// 组件卸载前销毁图表实例
onBeforeUnmount(() => {
  if (articleChartInstance) {
    articleChartInstance.destroy()
  }
  if (interactionChartInstance) {
    interactionChartInstance.destroy()
  }
})
</script>

<style scoped>
.article-stats-page {
  padding: 20px 0;
  background-color: var(--background-color);
  min-height: calc(100vh - 200px);
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px;
}

.page-title {
  font-size: 28px;
  margin-bottom: 20px;
  color: var(--text-color);
  text-align: center;
}

.stats-header {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 20px;
}

.date-range-selector {
  display: flex;
  align-items: center;
  gap: 10px;
}

/* 统计卡片样式 */
.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 15px;
  margin-bottom: 20px;
}

.avg-stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 10px;
  margin-bottom: 30px;
}

.stat-card {
  background-color: var(--card-background);
  border-radius: 8px;
  padding: 15px;
  display: flex;
  align-items: center;
  gap: 15px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s, box-shadow 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.avg-stats-cards .stat-card {
  flex-direction: column;
  text-align: center;
  padding: 10px;
  gap: 5px;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  color: white;
}

.stat-icon.articles {
  background-color: #3498db;
}

.stat-icon.views {
  background-color: #e74c3c;
}

.stat-icon.likes {
  background-color: #f39c12;
}

.stat-icon.comments {
  background-color: #2ecc71;
}

.stat-icon.collects {
  background-color: #9b59b6;
}

.stat-icon.shares {
  background-color: #1abc9c;
}

.stat-content {
  flex: 1;
}

.stat-title {
  font-size: 14px;
  margin: 0 0 5px 0;
  color: var(--text-secondary-color);
  font-weight: normal;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  margin: 0;
  color: var(--text-color);
}

.avg-stats-cards .stat-title {
  font-size: 12px;
}

.avg-stats-cards .stat-value {
  font-size: 20px;
}

/* 图表区域样式 */
.charts-section {
  display: grid;
  grid-template-columns: 1fr;
  gap: 20px;
  margin-top: 20px;
}

.chart-card {
  background-color: var(--card-background);
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.chart-title {
  font-size: 18px;
  margin: 0 0 20px 0;
  color: var(--text-color);
  font-weight: 600;
}

.chart-container {
  height: 300px;
  position: relative;
}

@media (min-width: 768px) {
  .charts-section {
    grid-template-columns: 1fr 1fr;
  }

  .stats-cards {
    grid-template-columns: repeat(3, 1fr);
  }

  .avg-stats-cards {
    grid-template-columns: repeat(5, 1fr);
  }
}

@media (max-width: 767px) {
  .stats-cards {
    grid-template-columns: repeat(2, 1fr);
  }

  .avg-stats-cards {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 480px) {
  .stats-cards {
    grid-template-columns: 1fr;
  }

  .avg-stats-cards {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>

