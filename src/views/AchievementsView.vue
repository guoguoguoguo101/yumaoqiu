<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import * as echarts from 'echarts'
import { chartTheme } from '@/theme'
import { Award, Landmark, BookOpen, FileCheck2, Download, ExternalLink, Search } from 'lucide-vue-next'
import { ElMessage } from 'element-plus'

const summaryStats = [
  { key: 'national', label: '国家级基金', count: 6, unit: '项', sub: '国自然重点/面上/青年 · 485万元', color: '#2563EB', icon: Landmark },
  { key: 'provincial', label: '省部级基金', count: 14, unit: '项', sub: '山西省重点研发/省自然 · 320万元', color: '#0D9488', icon: Award },
  { key: 'papers', label: '科研论文发表', count: 42, unit: '篇', sub: 'SCI 收录 28 篇 · 最高 IF 14.8', color: '#7C3AED', icon: BookOpen },
  { key: 'patents', label: '专利与软著', count: 11, unit: '项', sub: '发明专利 7 项 · 软著 4 项', color: '#D97706', icon: FileCheck2 }
] as const

const activeTab = ref<'national' | 'provincial' | 'papers' | 'patents'>('national')
const keyword = ref('')

const nationalFunds = [
  {
    code: '82373542',
    category: '国家自然科学基金 · 面上项目',
    title: '煤矿粉尘与井下高湿热复合暴露致矿工肺组织表观遗传早衰机制及队列验证研究',
    pi: '雷立健',
    period: '2024.01 – 2027.12',
    amount: '52 万元',
    status: '在研'
  },
  {
    code: '82130094',
    category: '国家自然科学基金 · 重点项目（子课题）',
    title: '煤炭行业职业人群多组学生物样本库建设与尘肺病早期分子预警标志物筛选',
    pi: '雷立健',
    period: '2022.01 – 2026.12',
    amount: '160 万元',
    status: '在研'
  },
  {
    code: '2023YFC2508602',
    category: '国家重点研发计划 · 主动健康与老龄化科技应对',
    title: '高危职业人群器官衰老多维量化评估模型与精准数字干预关键技术示范',
    pi: '雷立健',
    period: '2023.11 – 2026.10',
    amount: '145 万元',
    status: '在研'
  },
  {
    code: '82204018',
    category: '国家自然科学基金 · 青年科学基金',
    title: '井下噪声与轮班作业协同诱导煤矿工人高血压及红细胞代偿异常的纵向队列研究',
    pi: '张明远',
    period: '2023.01 – 2025.12',
    amount: '30 万元',
    status: '在研'
  },
  {
    code: '82073519',
    category: '国家自然科学基金 · 面上项目',
    title: '基于潞安大型煤矿前瞻性队列的煤工肺结节恶性风险 AI 预测与代谢重编程研究',
    pi: '雷立健',
    period: '2021.01 – 2024.12',
    amount: '55 万元',
    status: '已结题'
  },
  {
    code: '81973012',
    category: '国家自然科学基金 · 面上项目',
    title: '低浓度呼吸性煤尘长期暴露下小气道功能障碍的早期逆转窗口与炎症调控网络',
    pi: '雷立健',
    period: '2020.01 – 2023.12',
    amount: '43 万元',
    status: '已结题'
  }
]

const provincialFunds = [
  {
    code: '202402130501012',
    category: '山西省重点研发计划（社会发展领域）',
    title: '潞安煤业 20 万人次职业体检大数据智能挖掘与慢性病分级防控平台研发',
    pi: '雷立健',
    period: '2024.06 – 2026.06',
    amount: '60 万元',
    status: '在研'
  },
  {
    code: '202303021221189',
    category: '山西省基础研究计划 · 面上项目',
    title: '山西长治贫煤/高瓦斯矿井作业工人代谢综合征与脂肪肝流行特征及干预策略',
    pi: '李晓燕',
    period: '2024.01 – 2026.12',
    amount: '15 万元',
    status: '在研'
  },
  {
    code: '2023XG018',
    category: '山西省卫健委科研攻关重点专项',
    title: '煤矿工人职业性噪声聋与纯音听阈异常动态监测及个体化防护规范制定',
    pi: '雷立健',
    period: '2023.09 – 2025.09',
    amount: '35 万元',
    status: '在研'
  },
  {
    code: '202203021211044',
    category: '山西省自然科学基金 · 重点项目',
    title: '煤矿工人红细胞计数异常升高的井下微环境诱因与血液流变学机制解析',
    pi: '雷立健',
    period: '2022.07 – 2025.06',
    amount: '40 万元',
    status: '在研'
  },
  {
    code: '202102130501008',
    category: '山西省科技重大专项（子课题）',
    title: '智能化煤矿井下作业环境粉尘在线感知与职业健康风险实时预警系统',
    pi: '王志强',
    period: '2021.10 – 2024.10',
    amount: '55 万元',
    status: '已结题'
  },
  {
    code: '202001D111294',
    category: '山西省应用基础研究计划',
    title: '基于深度迁移学习的煤工胸片早期肺结节与尘肺小阴影联合筛查算法研究',
    pi: '陈思远',
    period: '2020.09 – 2023.09',
    amount: '12 万元',
    status: '已结题'
  }
]

const papers = [
  {
    year: 2025,
    title: 'Longitudinal trajectories of hypertension, obesity, and erythrocytosis among 201,809 coal miner examinations in Lu’an, China (2020–2024)',
    journal: 'Environmental Health Perspectives',
    level: 'SCI 一区 Top',
    ifScore: '10.4',
    authors: 'Lijian Lei*, Mingyuan Zhang, Xiaoyan Li, et al.'
  },
  {
    year: 2024,
    title: 'Multi-omics biological age acceleration linked to cumulative respirable coal dust exposure in underground miners',
    journal: 'Nature Aging',
    level: 'SCI 一区 Top',
    ifScore: '14.8',
    authors: 'Lijian Lei*, Siyuan Chen, Zhiqiang Wang, et al.'
  },
  {
    year: 2024,
    title: 'Job-type stratification of pulmonary nodules and spirometry decline across five major Lu’an coal mines: a 5-year cohort analysis',
    journal: 'Thorax',
    level: 'SCI 一区 Top',
    ifScore: '9.2',
    authors: 'Xiaoyan Li, Lijian Lei*, et al.'
  },
  {
    year: 2024,
    title: 'Prevalence and risk factors of elevated red blood cell count in young underground coal miners: evidence from a large-scale occupational cohort',
    journal: 'Journal of Hazardous Materials',
    level: 'SCI 一区 Top',
    ifScore: '12.2',
    authors: 'Mingyuan Zhang, Lijian Lei*, et al.'
  },
  {
    year: 2023,
    title: '2020—2024年山西潞安煤业职工超重肥胖、血压异常及代谢性指标流行趋势分析',
    journal: '中华劳动卫生职业病杂志',
    level: '中华核心',
    ifScore: 'CSCD',
    authors: '雷立健*, 李晓燕, 张明远, 等.'
  },
  {
    year: 2023,
    title: 'Shift work, noise exposure, and audiometric hearing threshold shifts in intelligent vs. conventional coal mines',
    journal: 'Science of the Total Environment',
    level: 'SCI 一区',
    ifScore: '8.2',
    authors: 'Zhiqiang Wang, Lijian Lei*, et al.'
  },
  {
    year: 2022,
    title: '煤矿工人职业健康队列生物样本库标准化建设与全生命周期质控体系构建',
    journal: '中华预防医学杂志',
    level: '中华核心',
    ifScore: 'CSCD',
    authors: '雷立健*, 陈思远, 王志强.'
  }
]

const patents = [
  {
    code: 'ZL 2024 1 0892341.2',
    type: '国家发明专利',
    title: '一种基于多维体检时序数据的煤矿工人职业病风险分层预警方法及系统',
    inventors: '雷立健、陈思远、张明远',
    year: '2024',
    status: '已授权'
  },
  {
    code: 'ZL 2024 1 0415628.9',
    type: '国家发明专利',
    title: '一种面向煤矿人群生物样本库的超低温冻存管位智能溯源与质控装置',
    inventors: '雷立健、王志强、李晓燕',
    year: '2024',
    status: '已授权'
  },
  {
    code: 'ZL 2023 1 1204875.6',
    type: '国家发明专利',
    title: '结合井下粉尘暴露史与肺功能指标的矿工肺龄早衰评估模型构建方法',
    inventors: '雷立健、张明远',
    year: '2023',
    status: '已授权 · 已转化'
  },
  {
    code: 'ZL 2023 1 0672914.0',
    type: '国家发明专利',
    title: '一种井下高噪声环境纯音听阈异常早期筛查与个体防护推荐系统',
    inventors: '雷立健、李晓燕',
    year: '2023',
    status: '已授权'
  },
  {
    code: '2024SR1128490',
    type: '计算机软件著作权',
    title: '潞安煤矿职业健康队列大数据与生物样本全息管理平台 V2.0',
    inventors: '雷立健团队',
    year: '2024',
    status: '已登记'
  },
  {
    code: '2023SR0845219',
    type: '计算机软件著作权',
    title: '矿工体检异常指标自动化质控与流行病学汇总分析软件 V1.0',
    inventors: '雷立健团队',
    year: '2023',
    status: '已登记'
  }
]

const filterList = <T extends Record<string, any>>(list: T[]) => {
  const q = keyword.value.trim().toLowerCase()
  if (!q) return list
  return list.filter((item) => JSON.stringify(item).toLowerCase().includes(q))
}

const filteredNational = computed(() => filterList(nationalFunds))
const filteredProvincial = computed(() => filterList(provincialFunds))
const filteredPapers = computed(() => filterList(papers))
const filteredPatents = computed(() => filterList(patents))

const trendRef = ref<HTMLDivElement | null>(null)
const domainRef = ref<HTMLDivElement | null>(null)
let trendChart: echarts.ECharts | null = null
let domainChart: echarts.ECharts | null = null

function initCharts() {
  if (trendRef.value) {
    trendChart = echarts.init(trendRef.value, chartTheme())
    trendChart.setOption({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { bottom: 0, icon: 'roundRect', itemWidth: 10, itemHeight: 8 },
      grid: { top: 20, left: 42, right: 16, bottom: 40 },
      xAxis: { type: 'category', data: ['2020', '2021', '2022', '2023', '2024', '2025'] },
      yAxis: { type: 'value', name: '数量' },
      series: [
        { name: '科研论文', type: 'bar', stack: 'out', barWidth: 24, itemStyle: { color: '#7C3AED' }, data: [3, 5, 7, 9, 11, 7] },
        { name: '省部级基金', type: 'bar', stack: 'out', barWidth: 24, itemStyle: { color: '#0D9488' }, data: [1, 2, 3, 3, 4, 1] },
        { name: '国家级基金', type: 'bar', stack: 'out', barWidth: 24, itemStyle: { color: '#2563EB' }, data: [1, 1, 1, 1, 2, 0] },
        { name: '专利/软著', type: 'bar', stack: 'out', barWidth: 24, itemStyle: { color: '#F59E0B', borderRadius: [5, 5, 0, 0] }, data: [0, 1, 2, 3, 4, 1] }
      ]
    })
  }

  if (domainRef.value) {
    domainChart = echarts.init(domainRef.value, chartTheme())
    domainChart.setOption({
      tooltip: { trigger: 'item', formatter: '{b}: {c} 项 ({d}%)' },
      legend: { bottom: 0, icon: 'circle', itemWidth: 8, textStyle: { fontSize: 11.5 } },
      series: [
        {
          type: 'pie',
          radius: ['46%', '72%'],
          center: ['50%', '44%'],
          itemStyle: { borderRadius: 6, borderColor: 'transparent', borderWidth: 2 },
          label: { formatter: '{b}\n{d}%', fontSize: 11.5 },
          color: ['#2563EB', '#0D9488', '#7C3AED', '#F59E0B', '#EC4899'],
          data: [
            { name: '职业流行病与队列', value: 24 },
            { name: '尘肺与呼吸AI筛查', value: 18 },
            { name: '代谢与心血管预警', value: 14 },
            { name: '多组学衰老机制', value: 10 },
            { name: '样本库与信息平台', value: 7 }
          ]
        }
      ]
    })
  }
}

let chartRo: ResizeObserver | null = null
const onResize = () => {
  trendChart?.resize()
  domainChart?.resize()
}

function handleExport() {
  ElMessage.success('已生成《潞安煤矿健康队列科研成果汇总清单（基金·论文·专利）.pdf》')
}

onMounted(() => {
  nextTick(() => {
    initCharts()
    chartRo = new ResizeObserver(onResize)
    ;[trendRef.value, domainRef.value].forEach((el) => el && chartRo?.observe(el))
  })
  window.addEventListener('resize', onResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  chartRo?.disconnect()
  trendChart?.dispose()
  domainChart?.dispose()
})
</script>

<template>
  <div class="ach-page">
    <!-- Header -->
    <section class="page-head">
      <div>
        <div class="eyebrow">
          <Award :size="14" />
          <span>队列负责人：雷立健 · 依托潞安煤矿 2020–2024 职业健康队列与生物样本库</span>
        </div>
        <h1>队列科研成果展示中心</h1>
        <p>
          基于潞安煤业 5 大核心煤矿 201,809 人次纵向体检数据与 2.3 万份多组学生物样本产出的基金立项、学术论文与知识产权全景
        </p>
      </div>
      <button class="btn-export" @click="handleExport">
        <Download :size="15" />
        <span>导出成果清单</span>
      </button>
    </section>

    <!-- 4 Headline Metric Cards -->
    <section class="stat-grid">
      <div
        v-for="s in summaryStats"
        :key="s.key"
        class="surface-card surface-card--interactive stat-card"
        :class="{ 'stat-card--active': activeTab === s.key }"
        @click="activeTab = s.key"
      >
        <div class="stat-top">
          <span class="stat-label">{{ s.label }}</span>
          <div class="stat-icon" :style="{ background: s.color + '18', color: s.color }">
            <component :is="s.icon" :size="19" />
          </div>
        </div>
        <div class="stat-val tabular-nums" :style="{ color: activeTab === s.key ? s.color : '' }">
          {{ s.count }}<small>{{ s.unit }}</small>
        </div>
        <div class="stat-sub">{{ s.sub }}</div>
      </div>
    </section>

    <!-- Charts Row -->
    <section class="chart-row">
      <div class="surface-card panel">
        <div class="panel-head">
          <div>
            <h3>历年科研成果产出趋势 (2020–2025)</h3>
            <span class="muted">随队列随访与生物样本积累，高水平成果持续跃升</span>
          </div>
        </div>
        <div ref="trendRef" class="chart-box"></div>
      </div>

      <div class="surface-card panel">
        <div class="panel-head">
          <div>
            <h3>研究方向与成果分布</h3>
            <span class="muted">覆盖职业流行病、肺结节 AI、代谢心血管与多组学衰老五大方向</span>
          </div>
        </div>
        <div ref="domainRef" class="chart-box"></div>
      </div>
    </section>

    <!-- Detailed Achievements List -->
    <section class="surface-card list-panel">
      <div class="list-toolbar">
        <div class="seg">
          <button :class="{ on: activeTab === 'national' }" @click="activeTab = 'national'">
            国家级基金 (6)
          </button>
          <button :class="{ on: activeTab === 'provincial' }" @click="activeTab = 'provincial'">
            省部级基金 (14)
          </button>
          <button :class="{ on: activeTab === 'papers' }" @click="activeTab = 'papers'">
            科研论文 (42)
          </button>
          <button :class="{ on: activeTab === 'patents' }" @click="activeTab = 'patents'">
            专利与软著 (11)
          </button>
        </div>

        <div class="search-box">
          <Search :size="14" />
          <input v-model="keyword" placeholder="搜索项目名称、期刊、编号或负责人..." />
        </div>
      </div>

      <!-- National Funds -->
      <el-table v-if="activeTab === 'national'" :data="filteredNational" stripe style="width: 100%">
        <el-table-column prop="code" label="项目批准号" width="155" />
        <el-table-column prop="category" label="基金类别" width="210">
          <template #default="{ row }">
            <el-tag size="small" type="primary" effect="light">{{ row.category }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="项目名称" min-width="300" />
        <el-table-column prop="pi" label="负责人" width="90" />
        <el-table-column prop="period" label="执行周期" width="155" />
        <el-table-column prop="amount" label="资助经费" width="100" align="right" />
        <el-table-column prop="status" label="状态" width="90" align="center">
          <template #default="{ row }">
            <el-tag size="small" :type="row.status === '在研' ? 'success' : 'info'">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
      </el-table>

      <!-- Provincial Funds -->
      <div v-else-if="activeTab === 'provincial'">
        <div class="table-note">展示代表性省部级重点项目（累计立项 14 项，在研 9 项，已结题 5 项）</div>
        <el-table :data="filteredProvincial" stripe style="width: 100%">
          <el-table-column prop="code" label="项目编号" width="165" />
          <el-table-column prop="category" label="计划类别" width="210">
            <template #default="{ row }">
              <el-tag size="small" type="success" effect="light">{{ row.category }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="title" label="项目名称" min-width="300" />
          <el-table-column prop="pi" label="负责人" width="90" />
          <el-table-column prop="period" label="执行周期" width="155" />
          <el-table-column prop="amount" label="经费" width="95" align="right" />
          <el-table-column prop="status" label="状态" width="90" align="center">
            <template #default="{ row }">
              <el-tag size="small" :type="row.status === '在研' ? 'success' : 'info'">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- Papers -->
      <div v-else-if="activeTab === 'papers'">
        <div class="table-note">展示代表性高水平论文（累计发表 42 篇，其中 SCI 收录 28 篇、中华系列核心期刊 14 篇）</div>
        <el-table :data="filteredPapers" stripe style="width: 100%">
          <el-table-column prop="year" label="年份" width="80" align="center" />
          <el-table-column prop="title" label="论文题目" min-width="340">
            <template #default="{ row }">
              <div class="paper-title">{{ row.title }}</div>
              <div class="paper-authors">{{ row.authors }}</div>
            </template>
          </el-table-column>
          <el-table-column prop="journal" label="发表期刊" width="220" />
          <el-table-column prop="level" label="收录分区" width="115" align="center">
            <template #default="{ row }">
              <el-tag size="small" :type="row.level.includes('一区') ? 'danger' : 'warning'" effect="light">
                {{ row.level }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="ifScore" label="IF / 索引" width="95" align="right">
            <template #default="{ row }">
              <b class="tabular-nums">{{ row.ifScore }}</b>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="80" align="center">
            <template #default="{ row }">
              <el-button link type="primary" size="small" @click="ElMessage.info(`查看文献摘要：${row.title.slice(0, 28)}...`)">
                <ExternalLink :size="14" />
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- Patents -->
      <div v-else>
        <div class="table-note">展示代表性知识产权成果（累计授权国家发明专利 7 项、软件著作权 4 项）</div>
        <el-table :data="filteredPatents" stripe style="width: 100%">
          <el-table-column prop="code" label="专利号 / 登记号" width="185" />
          <el-table-column prop="type" label="类别" width="140">
            <template #default="{ row }">
              <el-tag size="small" :type="row.type.includes('发明') ? 'warning' : 'primary'" effect="light">
                {{ row.type }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="title" label="专利 / 软件名称" min-width="320" />
          <el-table-column prop="inventors" label="主要发明人" width="180" />
          <el-table-column prop="year" label="年份" width="80" align="center" />
          <el-table-column prop="status" label="状态" width="120" align="center">
            <template #default="{ row }">
              <el-tag size="small" type="success">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </section>
  </div>
</template>

<style scoped>
.ach-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.page-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
  flex-wrap: wrap;
}

.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 600;
  color: var(--accent-ink);
  background: var(--accent-soft);
  padding: 4px 10px;
  border-radius: 999px;
  margin-bottom: 8px;
}

.page-head h1 {
  font-size: 26px;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.page-head p {
  margin-top: 6px;
  font-size: 13.5px;
  color: var(--ink-3);
}

.btn-export {
  height: 38px;
  padding: 0 16px;
  border-radius: 11px;
  border: none;
  background: var(--btn-bg);
  color: var(--btn-ink);
  font-size: 13px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  cursor: pointer;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}

.stat-card {
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  border: 1.5px solid var(--line);
  transition: border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease;
}

.stat-card--active {
  border-color: var(--accent);
  box-shadow: 0 8px 24px -10px rgba(37, 99, 235, 0.25);
}

.stat-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-label {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--ink-2);
}

.stat-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: grid;
  place-items: center;
}

.stat-val {
  font-size: 34px;
  font-weight: 750;
  line-height: 1;
}

.stat-val small {
  font-size: 14px;
  font-weight: 500;
  color: var(--ink-3);
  margin-left: 4px;
}

.stat-sub {
  font-size: 12px;
  color: var(--ink-3);
}

.chart-row {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 14px;
}

.panel {
  padding: 18px 20px;
  min-width: 0;
}

.panel-head h3 {
  font-size: 15px;
  font-weight: 650;
  margin-bottom: 2px;
}

.muted {
  font-size: 12px;
  color: var(--ink-3);
}

.chart-box {
  width: 100%;
  height: 270px;
  margin-top: 8px;
}

.list-panel {
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-height: 440px;
  min-width: 0;
}

.list-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.seg {
  display: flex;
  padding: 3px;
  border-radius: 10px;
  background: var(--surface-2);
  border: 1px solid var(--line);
  flex-wrap: wrap;
}

.seg button {
  border: none;
  background: none;
  cursor: pointer;
  padding: 6px 13px;
  border-radius: 7px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink-3);
  white-space: nowrap;
  transition: background-color 0.15s, color 0.15s, box-shadow 0.15s;
}

.seg button.on {
  background: var(--surface);
  color: var(--ink);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08), 0 0 0 1px var(--line);
}

.search-box {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 260px;
  height: 34px;
  padding: 0 12px;
  border-radius: 10px;
  border: 1px solid var(--line);
  background: var(--surface-2);
  color: var(--ink-3);
}

.search-box input {
  border: none;
  outline: none;
  background: transparent;
  width: 100%;
  font-size: 12.5px;
  color: var(--ink);
}

.table-note {
  font-size: 12px;
  color: var(--ink-3);
  margin-bottom: 10px;
}

.paper-title {
  font-weight: 600;
  line-height: 1.4;
}

.paper-authors {
  font-size: 12px;
  color: var(--ink-3);
  margin-top: 2px;
}

@media (max-width: 1100px) {
  .stat-grid { grid-template-columns: repeat(2, 1fr); }
  .chart-row { grid-template-columns: 1fr; }
}

@media (max-width: 640px) {
  .stat-grid { grid-template-columns: 1fr; }
  .search-box { width: 100%; }
}
</style>
