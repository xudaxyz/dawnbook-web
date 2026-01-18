<template>
  <div class="article-stats-page">
    <!-- 头部导航 -->
    <Header />
    
    <!-- 主内容区域 -->
    <main class="stats-content">
      <div class="container">
        <!-- 页面标题 -->
        <div class="page-header">
          <p class="page-subtitle">了解你的文章表现, 优化创作策略</p>
        </div>

        <!-- 统计时间范围选择 -->
        <div class="stats-controls">
          <div class="controls-left">
            <div class="date-range-selector">
              <el-select
                  v-model="selectedDays"
                  placeholder="选择时间范围"
                  size="large"
                  @change="fetchStats"
                  class="days-selector"
              >
                <el-option label="7天" :value="7"></el-option>
                <el-option label="15天" :value="15"></el-option>
                <el-option label="30天" :value="30"></el-option>
                <el-option label="90天" :value="90"></el-option>
              </el-select>
            </div>
          </div>
          
          <div class="controls-right">
            <!-- 刷新数据按钮 -->
            <el-tooltip content="更新数据" placement="top">
              <el-button 
                  type="default" 
                  size="large"
                  @click="fetchStats"
                  :loading="loading"
                  class="refresh-button"
              >
                <template #icon>
                  <font-awesome-icon :icon="['fas', 'sync-alt']" size="1x"></font-awesome-icon>
                </template>
              </el-button>
            </el-tooltip>
            
            <!-- 数据更新时间 -->
            <div class="last-updated">
              <span class="update-time">数据更新于: {{ lastUpdated }}</span>
            </div>
          </div>
        </div>

        <!-- 统计卡片区域 - 概览数据 -->
        <div class="stats-overview">
          <div class="stat-card primary" @click="scrollToSection('trends')">
            <div class="stat-icon">
              <font-awesome-icon :icon="['fas', 'file-alt']" size="2x"></font-awesome-icon>
            </div>
            <div class="stat-content">
            <h3 class="stat-title">总文章数</h3>
            <p class="stat-value">{{ overview.totalArticles || 0 }}</p>
          </div>
          </div>

          <div class="stat-card success" @click="scrollToSection('views')">
            <div class="stat-icon">
              <font-awesome-icon :icon="['fas', 'eye']" size="2x"></font-awesome-icon>
            </div>
            <div class="stat-content">
            <h3 class="stat-title">总浏览量</h3>
            <p class="stat-value">{{ formatNumber(overview.totalViews || 0) }}</p>
          </div>
          </div>

          <div class="stat-card warning" @click="scrollToSection('engagement')">
            <div class="stat-icon">
              <font-awesome-icon :icon="['fas', 'heart']" size="2x"></font-awesome-icon>
            </div>
            <div class="stat-content">
            <h3 class="stat-title">总互动数</h3>
            <p class="stat-value">{{ formatNumber(overview.totalInteractions || 0) }}</p>
          </div>
          </div>

          <div class="stat-card info" @click="scrollToSection('top-articles')">
            <div class="stat-icon">
              <font-awesome-icon :icon="['fas', 'chart-line']" size="2x"></font-awesome-icon>
            </div>
            <div class="stat-content">
            <h3 class="stat-title">平均阅读量</h3>
            <p class="stat-value">{{ formatNumber(overview.avgViews || 0) }}</p>
          </div>
          </div>
        </div>

        <!-- 核心指标卡片 -->
        <div class="core-metrics">
          <div class="metric-card">
            <div class="metric-header">
              <h3 class="metric-title">点赞数</h3>
              <span class="metric-value">{{ formatNumber(overview.totalLikes || 0) }}</span>
            </div>
            <div class="metric-trend">
              <div class="trend-bar" :style="{ width: calculateTrendWidth(overview.totalLikes) }"></div>
            </div>
          </div>

          <div class="metric-card">
            <div class="metric-header">
              <h3 class="metric-title">评论数</h3>
              <span class="metric-value">{{ formatNumber(overview.totalComments || 0) }}</span>
            </div>
            <div class="metric-trend">
              <div class="trend-bar" :style="{ width: calculateTrendWidth(overview.totalComments) }"></div>
            </div>
          </div>

          <div class="metric-card">
            <div class="metric-header">
              <h3 class="metric-title">收藏数</h3>
              <span class="metric-value">{{ formatNumber(overview.totalCollects || 0) }}</span>
            </div>
            <div class="metric-trend">
              <div class="trend-bar" :style="{ width: calculateTrendWidth(overview.totalCollects) }"></div>
            </div>
          </div>

          <div class="metric-card">
            <div class="metric-header">
              <h3 class="metric-title">转发数</h3>
              <span class="metric-value">{{ formatNumber(overview.totalShares || 0) }}</span>
            </div>
            <div class="metric-trend">
              <div class="trend-bar" :style="{ width: calculateTrendWidth(overview.totalShares) }"></div>
            </div>
          </div>
        </div>

        <!-- 图表区域 -->
        <div class="charts-section" id="trends">
          <!-- 文章发布趋势图 -->
          <div class="chart-card">
            <h2 class="chart-title">
              <font-awesome-icon :icon="['fas', 'chart-line']"></font-awesome-icon>
              文章发布趋势
            </h2>
            <div class="chart-container">
              <canvas ref="articleChart"></canvas>
            </div>
          </div>

          <!-- 浏览量和互动趋势图 -->
          <div class="chart-card">
            <h2 class="chart-title">
              <font-awesome-icon :icon="['fas', 'chart-line']"></font-awesome-icon>
              浏览量与互动趋势
            </h2>
            <div class="chart-container">
              <canvas ref="interactionChart"></canvas>
            </div>
          </div>

          <!-- 互动类型分布图 -->
          <div class="chart-card">
            <h2 class="chart-title">
              <font-awesome-icon :icon="['fas', 'pie-chart']"></font-awesome-icon>
              互动类型分布
            </h2>
            <div class="chart-container">
              <canvas ref="interactionTypeChart"></canvas>
            </div>
          </div>
        </div>

        <!-- 热门文章列表 -->
        <div class="top-articles-section" id="top-articles">
          <h2 class="section-title">
            <font-awesome-icon :icon="['fas', 'fire']"></font-awesome-icon>
            热门文章
          </h2>
          <div class="articles-grid">
            <div 
                v-for="article in topArticles" 
                :key="article.id"
                class="article-card"
                @click="viewArticle(article.id)"
              >
              <div class="article-rank">{{ article.rank }}</div>
              <div class="article-info">
                <h3 class="article-title">{{ article.title }}</h3>
                <p class="article-meta">
                  <span class="meta-item">
                    <font-awesome-icon :icon="['fas', 'eye']"></font-awesome-icon>
                    {{ formatNumber(article.viewCount) }}
                  </span>
                  <span class="meta-item">
                    <font-awesome-icon :icon="['fas', 'heart']"></font-awesome-icon>
                    {{ formatNumber(article.likeCount) }}
                  </span>
                  <span class="meta-item">
                    <font-awesome-icon :icon="['fas', 'comment']"></font-awesome-icon>
                    {{ formatNumber(article.commentCount) }}
                  </span>
                  <span class="meta-item">
                    <font-awesome-icon :icon="['fas', 'bookmark']"></font-awesome-icon>
                    {{ formatNumber(article.collectCount) }}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- 数据洞察 -->
        <div class="insights-section">
          <h2 class="section-title">
            <font-awesome-icon :icon="['fas', 'lightbulb']"></font-awesome-icon>
            数据洞察
          </h2>
          <div class="insights-grid">
            <div class="insight-card">
              <div class="insight-icon">
                <font-awesome-icon :icon="['fas', 'chart-bar']"></font-awesome-icon>
              </div>
              <h3 class="insight-title">内容表现</h3>
              <p class="insight-content">你的文章平均阅读量为 {{ formatNumber(overview.avgViews) }} 次, 继续保持优质内容的创作。</p>
            </div>

            <div class="insight-card">
              <div class="insight-icon">
                <font-awesome-icon :icon="['fas', 'comments']"></font-awesome-icon>
              </div>
              <h3 class="insight-title">互动分析</h3>
              <p class="insight-content">每篇文章平均获得 {{ formatNumber(overview.avgComments) }} 条评论, 建议积极回应用户评论, 增强互动。</p>
            </div>

            <div class="insight-card">
              <div class="insight-icon">
                <font-awesome-icon :icon="['fas', 'fire']"></font-awesome-icon>
              </div>
              <h3 class="insight-title">热门趋势</h3>
              <p class="insight-content">根据趋势数据, 继续关注热门话题, 保持创作频率, 提高文章曝光度。</p>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- 页脚 -->
    <footer class="stats-footer">
      <div class="container">
        <div class="footer-content">
          <div class="footer-info">
            <h3 class="footer-logo">Dawn Book</h3>
            <p class="footer-description">发现知识的曙光, 开启智慧的旅程</p>
          </div>
          <div class="footer-links">
            <div class="link-group">
              <h4>关于我们</h4>
              <ul>
                <li><a href="#">平台介绍</a></li>
                <li><a href="#">团队成员</a></li>
                <li><a href="#">联系我们</a></li>
                <li><a href="#">加入我们</a></li>
              </ul>
            </div>
            <div class="link-group">
              <h4>帮助中心</h4>
              <ul>
                <li><a href="#">使用指南</a></li>
                <li><a href="#">常见问题</a></li>
                <li><a href="#">意见反馈</a></li>
                <li><a href="#">隐私政策</a></li>
              </ul>
            </div>
            <div class="link-group">
              <h4>更多服务</h4>
              <ul>
                <li><a href="#">内容合作</a></li>
                <li><a href="#">广告投放</a></li>
                <li><a href="#">API文档</a></li>
                <li><a href="#">开发者社区</a></li>
              </ul>
            </div>
          </div>
        </div>
        <div class="footer-bottom">
          <p class="footer-copyright">© 2024 Dawn Book. 保留所有权利.</p>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import {ref, onMounted, watch, onBeforeUnmount} from 'vue'
import {ElMessage} from 'element-plus'
import {useRouter} from 'vue-router'
import {articleApi} from '../../api/index'
import Chart from 'chart.js/auto'
import {useAuthStore} from '@/stores/auth.js'
import Header from '../../components/common/Header.vue'

// 响应式数据
const selectedDays = ref(30)
const stats = ref({overview: {}, trends: []})
const overview = ref({
  totalArticles: 0,
  totalViews: 0,
  totalLikes: 0,
  totalComments: 0,
  totalCollects: 0,
  totalShares: 0,
  totalInteractions: 0,
  avgViews: 0,
  avgLikes: 0,
  avgComments: 0,
  avgCollects: 0,
  avgShares: 0
})
const trends = ref([])
const topArticles = ref([])
const loading = ref(false)
const lastUpdated = ref(new Date().toLocaleString())
const authStore = useAuthStore()
const lastFetchTime = ref(0)
const MIN_REFRESH_INTERVAL = 60000 // 1分钟
const router = useRouter()

// 图表引用
const articleChart = ref(null)
const interactionChart = ref(null)
const interactionTypeChart = ref(null)
let articleChartInstance = null
let interactionChartInstance = null
let interactionTypeChartInstance = null

// 格式化数字 (添加千位分隔符)
const formatNumber = (num) => {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")
}

// 滚动到指定区域
const scrollToSection = (sectionId) => {
  const element = document.getElementById(sectionId)
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

// 计算趋势条宽度
const calculateTrendWidth = (value) => {
  if (!value || value === 0) return '10%' // 最小值10%
  // 计算所有互动类型的最大值
  const maxValue = Math.max(
    overview.value.totalLikes || 0,
    overview.value.totalComments || 0,
    overview.value.totalCollects || 0,
    overview.value.totalShares || 0
  )
  if (maxValue === 0) return '10%'
  // 计算相对宽度, 最大100%
  const width = Math.min((value / maxValue) * 100, 100)
  return `${width}%`
}


// 查看文章详情
const viewArticle = (articleId) => {
  // 跳转到文章详情页
  router.push(`/article/${articleId}`)
}


// 获取统计数据
const fetchStats = async () => {
  // 检查是否在1分钟内已经刷新过数据
  const now = Date.now()
  if (lastFetchTime.value > 0 && now - lastFetchTime.value < MIN_REFRESH_INTERVAL) {
    ElMessage.warning('数据刷新过于频繁, 请稍后再试')
    return
  }
  
  loading.value = true
  try {
    // 检查用户是否登录
    if (!authStore.isLoggedIn || !authStore.userInfo || !authStore.userInfo.id) {
      ElMessage.warning('请先登录后再查看统计数据')
      loading.value = false
      return
    }
    
    // 调用后端API获取统计数据
    const response = await articleApi.getUserArticleStats(authStore.userInfo.id, selectedDays.value)
    if (response.code === 200 && response.data) {
      const statsData = response.data
      
      // 更新概览数据
      overview.value = {
        totalArticles: statsData.totalArticles || 0,
        totalViews: statsData.totalViews || 0,
        totalLikes: statsData.totalLikes || 0,
        totalComments: statsData.totalComments || 0,
        totalCollects: statsData.totalCollects || 0,
        totalShares: statsData.totalShares || 0,
        totalInteractions: (statsData.totalLikes || 0) + (statsData.totalComments || 0) + (statsData.totalCollects || 0) + (statsData.totalShares || 0),
        avgViews: statsData.avgViews || 0,
        avgLikes: statsData.avgLikes || 0,
        avgComments: statsData.avgComments || 0,
        avgCollects: statsData.avgCollects || 0,
        avgShares: statsData.avgShares || 0
      }
      
      // 更新趋势数据
      trends.value = statsData.trends || []
      
      // 生成热门文章列表 (基于真实文章数据)
      await generateTopArticles()

      
      lastUpdated.value = new Date().toLocaleString()
      lastFetchTime.value = now // 更新上次刷新时间
      
      // 更新图表
      updateCharts()
    } else {
      ElMessage.error('获取统计数据失败')
    }
  } catch (error) {
    ElMessage.error('获取统计数据失败')
    console.error('获取统计数据失败:', error)
  } finally {
    loading.value = false
  }
}

// 生成热门文章列表
const generateTopArticles = async () => {
  try {
    // 调用后端API获取用户文章列表
    const response = await articleApi.getUserArticles(authStore.userInfo.id, {
      pageNum: 1,
      pageSize: 10,
      status: 1 // 只获取已发布的文章
    });
    
    if (response.code === 200 && response.data && response.data.record) {
      // 从文章列表中获取数据并按浏览量排序
      topArticles.value = response.data.record
        .map(article => ({
          id: article.id,
          title: article.title,
          viewCount: article.viewCount || 0,
          likeCount: article.likeCount || 0,
          commentCount: article.commentCount || 0,
          collectCount: article.collectCount || 0,
          shareCount: article.shareCount || 0
        }))
        .sort((a, b) => b.viewCount - a.viewCount)
        .slice(0, 3); // 只取前3篇热门文章
      
      // 添加排名
      topArticles.value.forEach((article, index) => {
        article.rank = index + 1;
      });
    } else {
      topArticles.value = [];
    }
  } catch (error) {
    console.error('获取热门文章失败:', error);
    topArticles.value = [];
  }
}

// 初始化图表
const initCharts = () => {
  // 文章发布趋势图
  if (articleChart.value && !articleChartInstance) {
    articleChartInstance = new Chart(articleChart.value, {
      type: 'line',
      data: {
        labels: [],
        datasets: [{
          label: '文章数量',
          data: [],
          backgroundColor: 'rgba(54, 162, 235, 0.2)',
          borderColor: 'rgba(54, 162, 235, 1)',
          borderWidth: 3,
          tension: 0.4,
          fill: true,
          pointBackgroundColor: 'rgba(54, 162, 235, 1)',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 6,
          pointHoverRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: {
              usePointStyle: true,
              padding: 20
            }
          },
          tooltip: {
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            padding: 12,
            cornerRadius: 8,
            titleFont: {
              size: 14,
              weight: 'bold'
            },
            bodyFont: {
              size: 13
            },
            boxPadding: 6
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: {
              color: 'rgba(0, 0, 0, 0.05)'
            },
            ticks: {
              padding: 10
            }
          },
          x: {
            grid: {
              display: false
            },
            ticks: {
              padding: 10,
              maxRotation: 45,
              minRotation: 0
            }
          }
        },
        interaction: {
          intersect: false,
          mode: 'index'
        },
        animation: {
          duration: 1000,
          easing: 'easeOutQuart'
        }
      }
    })
  }

  // 浏览量与互动趋势图
  if (interactionChart.value && !interactionChartInstance) {
    interactionChartInstance = new Chart(interactionChart.value, {
      type: 'line',
      data: {
        labels: [],
        datasets: [{
          label: '浏览量',
          data: [],
          backgroundColor: 'rgba(255, 99, 132, 0.2)',
          borderColor: 'rgba(255, 99, 132, 1)',
          borderWidth: 3,
          tension: 0.4,
          fill: true,
          pointBackgroundColor: 'rgba(255, 99, 132, 1)',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 6,
          pointHoverRadius: 8
        }, {
          label: '互动量',
          data: [],
          backgroundColor: 'rgba(75, 192, 192, 0.2)',
          borderColor: 'rgba(75, 192, 192, 1)',
          borderWidth: 3,
          tension: 0.4,
          fill: true,
          pointBackgroundColor: 'rgba(75, 192, 192, 1)',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 6,
          pointHoverRadius: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: {
              usePointStyle: true,
              padding: 20
            }
          },
          tooltip: {
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            padding: 12,
            cornerRadius: 8,
            titleFont: {
              size: 14,
              weight: 'bold'
            },
            bodyFont: {
              size: 13
            },
            boxPadding: 6
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: {
              color: 'rgba(0, 0, 0, 0.05)'
            },
            ticks: {
              padding: 10
            }
          },
          x: {
            grid: {
              display: false
            },
            ticks: {
              padding: 10,
              maxRotation: 45,
              minRotation: 0
            }
          }
        },
        interaction: {
          intersect: false,
          mode: 'index'
        },
        animation: {
          duration: 1000,
          easing: 'easeOutQuart'
        }
      }
    })
  }

  // 互动类型分布图
  if (interactionTypeChart.value && !interactionTypeChartInstance) {
    interactionTypeChartInstance = new Chart(interactionTypeChart.value, {
      type: 'doughnut',
      data: {
        labels: ['点赞', '评论', '收藏', '转发'],
        datasets: [{
          data: [0, 0, 0, 0],
          backgroundColor: [
            'rgba(255, 99, 132, 0.8)',
            'rgba(54, 162, 235, 0.8)',
            'rgba(255, 206, 86, 0.8)',
            'rgba(75, 192, 192, 0.8)'
          ],
          borderColor: [
            'rgba(255, 99, 132, 1)',
            'rgba(54, 162, 235, 1)',
            'rgba(255, 206, 86, 1)',
            'rgba(75, 192, 192, 1)'
          ],
          borderWidth: 2,
          hoverOffset: 15
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'right',
            labels: {
              usePointStyle: true,
              padding: 20,
              font: {
                size: 13
              }
            }
          },
          tooltip: {
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            padding: 12,
            cornerRadius: 8,
            titleFont: {
              size: 14,
              weight: 'bold'
            },
            bodyFont: {
              size: 13
            },
            boxPadding: 6
          }
        },
        animation: {
          animateRotate: true,
          animateScale: true,
          duration: 1000,
          easing: 'easeOutQuart'
        },
        cutout: '60%'
      }
    })
  }
}

// 更新图表数据
const updateCharts = () => {
  if (articleChartInstance && interactionChartInstance) {
    // 检查是否有趋势数据
    if (trends.value && trends.value.length > 0) {
      // 准备图表数据
      const dates = trends.value.map(item => item.date)
      const articleCounts = trends.value.map(item => item.articleCount || 0)
      const viewCounts = trends.value.map(item => item.viewCount || 0)
      
      // 计算每日互动量
      const interactionCounts = trends.value.map(item => {
        return (item.likeCount || 0) + (item.commentCount || 0) + (item.collectCount || 0) + (item.shareCount || 0)
      })

      // 更新文章发布趋势图
      articleChartInstance.data.labels = dates
      articleChartInstance.data.datasets[0].data = articleCounts
      articleChartInstance.update()

      // 更新浏览量与互动趋势图
      interactionChartInstance.data.labels = dates
      interactionChartInstance.data.datasets[0].data = viewCounts
      interactionChartInstance.data.datasets[1].data = interactionCounts
      interactionChartInstance.update()
    } else {
      // 没有趋势数据时显示空状态
      articleChartInstance.data.labels = ['暂无数据']
      articleChartInstance.data.datasets[0].data = [0]
      articleChartInstance.update()

      interactionChartInstance.data.labels = ['暂无数据']
      interactionChartInstance.data.datasets[0].data = [0]
      interactionChartInstance.data.datasets[1].data = [0]
      interactionChartInstance.update()
    }
  }

  // 更新互动类型分布图
  if (interactionTypeChartInstance) {
    interactionTypeChartInstance.data.datasets[0].data = [
      overview.value.totalLikes || 0,
      overview.value.totalComments || 0,
      overview.value.totalCollects || 0,
      overview.value.totalShares || 0
    ]
    interactionTypeChartInstance.update()
  }
}

// 监听趋势数据变化
watch(trends, () => {
  updateCharts()
}, {deep: true})


// 组件挂载时获取数据和初始化图表
onMounted(() => {
  fetchStats() // 首次进入页面时自动刷新数据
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
  if (interactionTypeChartInstance) {
    interactionTypeChartInstance.destroy()
  }
})
</script>

<style scoped>
.article-stats-page {
  min-height: 100vh;
  background-color: var(--background-color);
  color: var(--text-color);
}

/* 主内容区域 */
.stats-content {
  padding-bottom:40px;
  min-height: calc(100vh - 120px);
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
}

/* 页面标题 */
.page-header {
  text-align: center;
  margin: 20px 0;
  padding: 0 20px;
}

.page-title {
  font-size: 36px;
  font-weight: 700;
  margin: 0 0 12px 0;
  color: var(--text-color);
  background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.page-subtitle {
  font-size: 18px;
  color: var(--text-secondary-color);
  margin: 0;
  font-weight: 400;
}

/* 统计控制区域 */
.stats-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 40px;
  flex-wrap: wrap;
  gap: 16px;
}

.controls-left {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.controls-right {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.last-updated {
  display: flex;
  align-items: center;
  font-size: 14px;
  color: var(--text-secondary-color);
  white-space: nowrap;
  margin-right: 0;
}

.update-time {
  font-weight: 500;
}

.days-selector {
  min-width: 180px;
}

.refresh-button {
  min-width: 40px;
  padding: 0 8px;
}

.quick-actions {
  display: flex;
  gap: 12px;
}

/* 概览统计卡片 */
.stats-overview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 24px;
  margin-bottom: 40px;
}

.stat-card {
  background: var(--card-background);
  border-radius: 16px;
  padding: 24px;
  box-shadow: var(--shadow-md);
  transition: all 0.3s ease;
  cursor: pointer;
  border: 1px solid var(--border-color);
  position: relative;
  overflow: hidden;
}

.stat-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 4px;
  height: 100%;
  border-radius: 16px 0 0 16px;
}

.stat-card.primary::before {
  background: linear-gradient(180deg, var(--primary-color), var(--primary-light));
}

.stat-card.success::before {
  background: linear-gradient(180deg, var(--success-color), var(--success-light));
}

.stat-card.warning::before {
  background: linear-gradient(180deg, var(--warning-color), var(--warning-light));
}

.stat-card.info::before {
  background: linear-gradient(180deg, var(--info-color), var(--info-light));
}

.stat-card:hover {
  transform: translateY(-8px);
  box-shadow: var(--shadow-lg);
}

.stat-icon {
  font-size: 36px;
  margin-bottom: 16px;
  color: var(--primary-color);
}

.stat-card.primary .stat-icon {
  color: var(--primary-color);
}

.stat-card.success .stat-icon {
  color: var(--success-color);
}

.stat-card.warning .stat-icon {
  color: var(--warning-color);
}

.stat-card.info .stat-icon {
  color: var(--info-color);
}

.stat-title {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary-color);
  margin: 0 0 8px 0;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.stat-value {
  font-size: 36px;
  font-weight: 700;
  color: var(--text-color);
  margin: 0 0 12px 0;
  line-height: 1.2;
}

.stat-change {
  font-size: 14px;
  font-weight: 500;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 4px;
}

.stat-change.positive {
  color: var(--success-color);
}

.stat-change.negative {
  color: var(--error-color);
}

/* 核心指标卡片 */
.core-metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-bottom: 40px;
}

.metric-card {
  background: var(--card-background);
  border-radius: 12px;
  padding: 20px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border-color);
  transition: all 0.3s ease;
}

.metric-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-md);
}

.metric-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.metric-title {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary-color);
  margin: 0;
}

.metric-value {
  font-size: 20px;
  font-weight: 600;
  color: var(--text-color);
}

.metric-trend {
  height: 8px;
  background: var(--border-color);
  border-radius: 4px;
  overflow: hidden;
}

.trend-bar {
  height: 100%;
  background: linear-gradient(90deg, var(--primary-color), var(--secondary-color));
  border-radius: 4px;
  transition: width 1s ease-out;
}

/* 图表区域 */
.charts-section {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 32px;
  margin-bottom: 48px;
}

@media (max-width: 768px) {
  .charts-section {
    grid-template-columns: 1fr;
  }
}

.chart-card {
  background: var(--card-background);
  border-radius: 16px;
  padding: 24px;
  box-shadow: var(--shadow-md);
  border: 1px solid var(--border-color);
  transition: all 0.3s ease;
}

.chart-card:hover {
  box-shadow: var(--shadow-lg);
}

.chart-title {
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 24px 0;
  color: var(--text-color);
  display: flex;
  align-items: center;
  gap: 12px;
}

.chart-container {
  height: 250px;
  position: relative;
}

@media (max-width: 768px) {
  .chart-container {
    height: 230px;
  }
}

@media (max-width: 480px) {
  .chart-container {
    height: 200px;
  }
}

/* 热门文章区域 */
.top-articles-section {
  margin-bottom: 48px;
}

.section-title {
  font-size: 24px;
  font-weight: 600;
  margin: 0 0 24px 0;
  color: var(--text-color);
  display: flex;
  align-items: center;
  gap: 12px;
}

.articles-grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.article-card {
  background: var(--card-background);
  border-radius: 12px;
  padding: 20px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border-color);
  transition: all 0.3s ease;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 20px;
  position: relative;
  overflow: hidden;
}

.article-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-md);
  border-color: var(--primary-color);
}

.article-rank {
  font-size: 28px;
  font-weight: 700;
  color: var(--primary-color);
  min-width: 40px;
  text-align: center;
  line-height: 1;
}

.article-card:nth-child(1) .article-rank {
  color: #FFD700;
}

.article-card:nth-child(2) .article-rank {
  color: #C0C0C0;
}

.article-card:nth-child(3) .article-rank {
  color: #CD7F32;
}

.article-info {
  flex: 1;
}

.article-title {
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 12px 0;
  color: var(--text-color);
  line-height: 1.4;
}

.article-meta {
  display: flex;
  gap: 16px;
  margin: 0;
  flex-wrap: wrap;
}

.meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  color: var(--text-secondary-color);
  font-weight: 500;
}

.article-trend {
  display: flex;
  align-items: center;
}

.trend-value {
  font-size: 14px;
  font-weight: 600;
  padding: 6px 12px;
  border-radius: 20px;
}

.trend-value.positive {
  background: rgba(103, 194, 58, 0.1);
  color: var(--success-color);
}

.trend-value.negative {
  background: rgba(245, 34, 45, 0.1);
  color: var(--error-color);
}

/* 创作建议区域 */
.insights-section {
  margin-bottom: 40px;
}

.insights-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
}

.insight-card {
  background: var(--card-background);
  border-radius: 16px;
  padding: 24px;
  box-shadow: var(--shadow-md);
  border: 1px solid var(--border-color);
  transition: all 0.3s ease;
  text-align: center;
}

.insight-card:hover {
  transform: translateY(-6px);
  box-shadow: var(--shadow-lg);
}

.insight-icon {
  font-size: 40px;
  color: var(--primary-color);
  margin-bottom: 16px;
  background: linear-gradient(135deg, rgba(103, 194, 58, 0.1), rgba(54, 162, 235, 0.1));
  width: 80px;
  height: 80px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.insight-title {
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 12px 0;
  color: var(--text-color);
}

.insight-content {
  font-size: 14px;
  color: var(--text-secondary-color);
  margin: 0;
  line-height: 1.5;
}

/* 页脚 */
.stats-footer {
  background: var(--footer-background);
  border-top: 1px solid var(--border-color);
  padding: 60px 0 30px;
  margin-top: 80px;
}

.footer-content {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 40px;
  flex-wrap: wrap;
  gap: 40px;
}

.footer-info {
  flex: 1;
  min-width: 250px;
}

.footer-logo {
  font-size: 24px;
  font-weight: 700;
  color: var(--text-color);
  margin: 0 0 16px 0;
  background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.footer-description {
  font-size: 14px;
  color: var(--text-secondary-color);
  line-height: 1.6;
  margin: 0;
}

.footer-links {
  display: flex;
  gap: 60px;
  flex-wrap: wrap;
}

.link-group {
  min-width: 150px;
}

.link-group h4 {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-color);
  margin: 0 0 16px 0;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.link-group ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.link-group li {
  margin-bottom: 10px;
}

.link-group a {
  font-size: 14px;
  color: var(--text-secondary-color);
  text-decoration: none;
  transition: color 0.3s ease;
}

.link-group a:hover {
  color: var(--primary-color);
}

.footer-bottom {
  border-top: 1px solid var(--border-color);
  padding-top: 20px;
  text-align: center;
}

.footer-copyright {
  font-size: 14px;
  color: var(--text-secondary-color);
  margin: 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .stats-footer {
    padding: 40px 0 20px;
    margin-top: 60px;
  }

  .footer-content {
    flex-direction: column;
    gap: 30px;
  }

  .footer-info {
    text-align: center;
  }

  .footer-links {
    justify-content: center;
    gap: 40px;
  }

  .link-group {
    text-align: center;
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .stats-content {
    padding: 24px 0;
  }

  .container {
    padding: 0 16px;
  }

  .page-title {
    font-size: 28px;
  }

  .page-subtitle {
    font-size: 16px;
  }

  .stats-controls {
    flex-direction: column;
    align-items: stretch;
  }

  .controls-left {
    justify-content: center;
    margin-bottom: 8px;
  }

  .controls-right {
    justify-content: center;
    flex-direction: column;
    gap: 10px;
  }

  .last-updated {
    order: 1;
    text-align: center;
    margin: 0;
  }

  .quick-actions {
    order: 2;
    justify-content: center;
  }

  .stats-overview {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .core-metrics {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }

  .charts-section {
    gap: 24px;
  }

  .chart-container {
    height: 280px;
  }

  .articles-grid {
    gap: 12px;
  }

  .article-card {
    padding: 16px;
    gap: 16px;
  }

  .article-title {
    font-size: 16px;
  }

  .article-meta {
    gap: 12px;
  }

  .meta-item {
    font-size: 12px;
  }

  .insights-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
}

@media (max-width: 480px) {
  .core-metrics {
    grid-template-columns: 1fr;
  }

  .chart-container {
    height: 240px;
  }

  .article-meta {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .stat-value {
    font-size: 28px;
  }

  .chart-title {
    font-size: 16px;
  }

  .section-title {
    font-size: 20px;
  }
}

/* 动画效果 */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.chart-card,
.stat-card,
.metric-card,
.article-card,
.insight-card {
  animation: fadeInUp 0.6s ease-out;
}

.chart-card:nth-child(2),
.stat-card:nth-child(2),
.metric-card:nth-child(2),
.article-card:nth-child(2),
.insight-card:nth-child(2) {
  animation-delay: 0.1s;
}

.chart-card:nth-child(3),
.stat-card:nth-child(3),
.metric-card:nth-child(3),
.article-card:nth-child(3),
.insight-card:nth-child(3) {
  animation-delay: 0.2s;
}

.chart-card:nth-child(4),
.stat-card:nth-child(4),
.metric-card:nth-child(4),
.article-card:nth-child(4) {
  animation-delay: 0.3s;
}
</style>

