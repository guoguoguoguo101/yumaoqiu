<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import changzhiGeoJson from '@/assets/changzhi.json'
import taiyuanGeoJson from '@/assets/taiyuan.json'
import shanxiGeoJson from '@/assets/shanxi.json'
import { getSitesByCohort, YEARLY_COHORT_MULTIPLIER, type MiningArea } from '@/mock/data'
import { activeCohort, currentCohortMeta } from '@/cohort'
import CohortSwitcher from '@/components/CohortSwitcher.vue'
import {
  Dna,
  FileSpreadsheet,
  ClipboardCheck,
  Leaf,
  Building2,
  ShieldCheck,
  ArrowUpRight,
  ChevronRight,
  Download,
  MapPin
} from 'lucide-vue-next'
import { ElMessage } from 'element-plus'

const router = useRouter()

const selectedYear = ref<string>('ALL')
const yearOptions = [
  { label: '全周期累计', value: 'ALL' },
  { label: '2024年度', value: '2024' },
  { label: '2023年度', value: '2023' },
  { label: '2022年度', value: '2022' },
  { label: '2021年度', value: '2021' },
  { label: '2020年度', value: '2020' }
]

const selectedMineId = ref<string>('wangzhuang')
const drawerVisible = ref(false)

const factor = computed(() => YEARLY_COHORT_MULTIPLIER[selectedYear.value] ?? 1)
const cohortMeta = computed(() => currentCohortMeta())

const scaledMines = computed(() =>
  getSitesByCohort(activeCohort.value).map((m) => ({
    ...m,
    scaledBio: Math.round(m.bioSamples * factor.value),
    scaledExam: Math.round(m.examReports * factor.value),
    scaledQuest: Math.round(m.questionnaires * factor.value),
    scaledEnvBatches:
      selectedYear.value === 'ALL'
        ? m.envBatches
        : m.envYears.includes(selectedYear.value.slice(-2))
          ? 1
          : 0
  }))
)

const selectedMine = computed(
  () => scaledMines.value.find((m) => m.id === selectedMineId.value) || scaledMines.value[0]
)

// KPI Totals (matches original 20,227 / 91,413 / 18,232 / 44 when ALL)
const kpiTotals = computed(() => {
  const bio = scaledMines.value.reduce((s, m) => s + m.scaledBio, 0)
  const exam = scaledMines.value.reduce((s, m) => s + m.scaledExam, 0)
  const quest = scaledMines.value.reduce((s, m) => s + m.scaledQuest, 0)
  const env = scaledMines.value.reduce((s, m) => s + m.scaledEnvBatches, 0)
  return { bio, exam, quest, env }
})

// Sorted Rankings
const bioRanked = computed(() =>
  [...scaledMines.value].sort((a, b) => b.scaledBio - a.scaledBio)
)
const maxBio = computed(() => Math.max(...bioRanked.value.map((m) => m.scaledBio), 1))

const examRanked = computed(() =>
  [...scaledMines.value].sort((a, b) => b.scaledExam - a.scaledExam)
)
const maxExam = computed(() => Math.max(...examRanked.value.map((m) => m.scaledExam), 1))

const envRanked = computed(() =>
  [...scaledMines.value].sort((a, b) => b.envPassRate - a.envPassRate)
)

// ECharts Map Instance
const mapRef = ref<HTMLDivElement | null>(null)
let mapChart: echarts.ECharts | null = null

const drawerChartRef = ref<HTMLDivElement | null>(null)
let drawerChart: echarts.ECharts | null = null

function selectMine(mineId: string) {
  selectedMineId.value = mineId
  renderMapOption()
}

function renderMapOption() {
  if (!mapChart) return
  const isMobile = window.innerWidth <= 768
  const mode = activeCohort.value
  const mapName = mode === 'luan' ? 'changzhi' : mode === 'laojunying' ? 'taiyuan' : 'shanxi'
  const mapCenter =
    mode === 'luan'
      ? [112.95, 36.42]
      : mode === 'laojunying'
        ? [112.48, 37.84]
        : [112.55, 37.35]
  const mapZoom = mode === 'luan' ? 1.18 : mode === 'laojunying' ? 1.45 : 1.12
  const regionLabel = mode === 'luan' ? '长治市' : mode === 'laojunying' ? '太原市' : '山西省'

  const normalPoints = scaledMines.value
    .filter((m) => m.id !== selectedMine.value.id)
    .map((m) => ({
      name: `${m.shortName} · ${m.activeWorkers.toLocaleString()}人`,
      mineId: m.id,
      workers: m.activeWorkers,
      value: [...m.coords, m.activeWorkers],
      itemStyle: { color: m.cohort === 'laojunying' ? '#0d9488' : '#ef4444' }
    }))

  const activePoint = [selectedMine.value].map((m) => ({
    name: `${m.name} · ${m.activeWorkers.toLocaleString()}人`,
    mineId: m.id,
    workers: m.activeWorkers,
    value: [...m.coords, m.activeWorkers]
  }))

  mapChart.setOption(
    {
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(15, 23, 42, 0.92)',
        borderColor: 'rgba(59, 130, 246, 0.4)',
        borderWidth: 1,
        padding: [10, 14],
        textStyle: { color: '#f8fafc', fontSize: 12 },
        formatter: (params: any) => {
          if (params.data?.mineId) {
            const m = scaledMines.value.find((item) => item.id === params.data.mineId)
            if (!m) return params.name
            return `
              <div style="font-weight:700;font-size:13px;margin-bottom:4px;color:#60a5fa">${m.name} (${m.district})</div>
              <div style="color:#34d399;margin-bottom:4px">${m.cohortLabel} · ${m.summary}</div>
              <div>队列人数：<b style="color:#fbbf24">${m.activeWorkers.toLocaleString()}</b> 人</div>
              <div>依托医院：${m.hospital}</div>
              <div>生物样本：<b>${m.scaledBio.toLocaleString()}</b> 份 · 体检：<b>${m.scaledExam.toLocaleString()}</b> 人次</div>
            `
          }
          return `<div style="font-weight:600">${regionLabel} · ${params.name}</div>`
        }
      },
      geo: {
        map: mapName,
        roam: true,
        zoom: mapZoom,
        center: mapCenter,
        layoutCenter: isMobile ? ['50%', '50%'] : ['58%', '52%'],
        layoutSize: isMobile ? '96%' : '90%',
        scaleLimit: { min: 0.85, max: 4 },
        label: {
          show: true,
          color: '#64748b',
          fontSize: 11,
          fontWeight: 500
        },
        itemStyle: {
          areaColor: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: '#f8fbff' },
              { offset: 1, color: '#e6effd' }
            ]
          },
          borderColor: '#64748b',
          borderWidth: 1.3,
          shadowColor: 'rgba(37, 99, 235, 0.12)',
          shadowBlur: 18,
          shadowOffsetY: 8
        },
        emphasis: {
          label: { color: '#1e40af', fontWeight: 600 },
          itemStyle: {
            areaColor: '#dbeafe',
            borderColor: '#2563eb',
            borderWidth: 1.6
          }
        }
      },
      series: [
        {
          name: '队列站点',
          type: 'scatter',
          coordinateSystem: 'geo',
          symbol: 'pin',
          symbolSize: isMobile ? 22 : 28,
          zlevel: 3,
          label: {
            show: !isMobile,
            formatter: '{b}',
            position: 'right',
            distance: 4,
            color: '#1e293b',
            fontSize: 11.5,
            fontWeight: 600,
            backgroundColor: 'rgba(255,255,255,0.88)',
            borderColor: '#cbd5e1',
            borderWidth: 1,
            borderRadius: 6,
            padding: [3, 7]
          },
          data: normalPoints
        },
        {
          name: '当前选中站点',
          type: 'effectScatter',
          coordinateSystem: 'geo',
          symbolSize: 16,
          showEffectOn: 'render',
          rippleEffect: {
            brushType: 'stroke',
            scale: 3.8,
            period: 3
          },
          zlevel: 5,
          itemStyle: {
            color: selectedMine.value.cohort === 'laojunying' ? '#0d9488' : '#2563eb',
            shadowBlur: 12,
            shadowColor: 'rgba(37, 99, 235, 0.6)'
          },
          label: {
            show: true,
            formatter: '{b}',
            position: 'top',
            distance: 8,
            color: '#ffffff',
            fontSize: 12,
            fontWeight: 700,
            backgroundColor: selectedMine.value.cohort === 'laojunying' ? '#0d9488' : '#2563eb',
            borderRadius: 8,
            padding: [5, 10],
            shadowColor: 'rgba(37, 99, 235, 0.35)',
            shadowBlur: 10
          },
          data: activePoint
        }
      ]
    },
    true
  )
}

function initMap() {
  if (!mapRef.value) return
  echarts.registerMap('changzhi', changzhiGeoJson as any)
  echarts.registerMap('taiyuan', taiyuanGeoJson as any)
  echarts.registerMap('shanxi', shanxiGeoJson as any)
  mapChart = echarts.init(mapRef.value)
  renderMapOption()

  mapChart.on('click', (params: any) => {
    if (params.data?.mineId) {
      selectMine(params.data.mineId)
    }
  })
}

function openMineDrawer(mine?: MiningArea) {
  if (mine) {
    selectedMineId.value = mine.id
  }
  drawerVisible.value = true
  nextTick(() => {
    renderDrawerChart()
  })
}

function renderDrawerChart() {
  if (!drawerChartRef.value) return
  if (!drawerChart) {
    drawerChart = echarts.init(drawerChartRef.value)
  }
  const m = selectedMine.value
  const years = ['2020', '2021', '2022', '2023', '2024']
  const bioSeries = [0.16, 0.19, 0.21, 0.22, 0.22].map((r) => Math.round(m.bioSamples * r))
  const examSeries = [0.17, 0.19, 0.2, 0.22, 0.22].map((r) => Math.round(m.examReports * r))

  drawerChart.setOption({
    tooltip: { trigger: 'axis' },
    legend: { bottom: 0, textStyle: { fontSize: 12 } },
    grid: { top: 24, left: 46, right: 24, bottom: 36 },
    xAxis: { type: 'category', data: years },
    yAxis: [
      { type: 'value', name: '体检数' },
      { type: 'value', name: '样本数' }
    ],
    series: [
      {
        name: '职业体检报告',
        type: 'bar',
        barWidth: 18,
        itemStyle: { borderRadius: [6, 6, 0, 0], color: '#3b82f6' },
        data: examSeries
      },
      {
        name: '生物样本入库',
        type: 'line',
        yAxisIndex: 1,
        smooth: true,
        lineStyle: { width: 3, color: '#10b981' },
        itemStyle: { color: '#10b981' },
        data: bioSeries
      }
    ]
  })
}

function handleExport() {
  ElMessage.success('已生成《潞安煤矿职业健康与生物样本库统计简报.pdf》导出任务')
}

let mapRo: ResizeObserver | null = null

function handleResize() {
  mapChart?.resize()
  drawerChart?.resize()
}

watch(selectedYear, () => {
  renderMapOption()
})

watch(activeCohort, (mode) => {
  const list = getSitesByCohort(mode)
  if (!list.some((m) => m.id === selectedMineId.value)) {
    selectedMineId.value = list[0]?.id || 'wangzhuang'
  }
  renderMapOption()
})

onMounted(() => {
  initMap()
  if (mapRef.value) {
    mapRo = new ResizeObserver(() => mapChart?.resize())
    mapRo.observe(mapRef.value)
  }
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  mapRo?.disconnect()
  mapChart?.dispose()
  drawerChart?.dispose()
})
</script>

<template>
  <div class="dashboard-page">
    <!-- Hero Banner -->
    <section class="hero-banner">
      <div class="hero-left">
        <div class="hero-icon-box">
          <MapPin :size="24" />
        </div>
        <div>
          <div class="hero-title-row">
            <h1 class="hero-title">
              {{ activeCohort === 'both' ? '人群健康队列数据地图' : activeCohort === 'laojunying' ? '老军营社区队列地图' : '潞安煤矿数据地图' }}
            </h1>
            <span class="live-badge">
              <span class="live-dot"></span>
              {{ cohortMeta.badge }}
            </span>
          </div>
          <p class="hero-sub">
            {{ cohortMeta.desc }} · {{ cohortMeta.region }}
          </p>
        </div>
      </div>

      <div class="hero-actions">
        <div class="year-segmented">
          <button
            v-for="opt in yearOptions"
            :key="opt.value"
            class="year-btn"
            :class="{ 'year-btn--active': selectedYear === opt.value }"
            @click="selectedYear = opt.value"
          >
            {{ opt.label }}
          </button>
        </div>
        <button class="export-btn" @click="handleExport">
          <Download :size="15" />
          <span>导出简报</span>
        </button>
      </div>
    </section>

    <!-- Cohort Selector Bar -->
    <section class="surface-card cohort-filter-bar">
      <div class="cfb-left">
        <span class="cfb-label">当前队列</span>
        <CohortSwitcher />
      </div>
      <span class="cfb-meta">{{ cohortMeta.region }} · 已接入 {{ scaledMines.length }} 个站点</span>
    </section>

    <!-- 4 Core KPI Metric Cards -->
    <section class="kpi-grid">
      <div class="surface-card surface-card--interactive kpi-card kpi-card--emerald" @click="router.push('/baseline')">
        <div class="kpi-icon kpi-icon--emerald">
          <Dna :size="24" />
        </div>
        <div class="kpi-body">
          <div class="kpi-label">生物样品库</div>
          <div class="kpi-value tabular-nums">{{ kpiTotals.bio.toLocaleString() }}</div>
          <div class="kpi-foot">
            <span class="trend-up"><ArrowUpRight :size="13" /> +14.8%</span>
            <span class="foot-note">全血/血浆/DNA/痰液多模态冻存</span>
          </div>
        </div>
      </div>

      <div class="surface-card surface-card--interactive kpi-card kpi-card--amber" @click="router.push('/baseline')">
        <div class="kpi-icon kpi-icon--amber">
          <FileSpreadsheet :size="24" />
        </div>
        <div class="kpi-body">
          <div class="kpi-label">体检报告</div>
          <div class="kpi-value tabular-nums">{{ kpiTotals.exam.toLocaleString() }}</div>
          <div class="kpi-foot">
            <span class="trend-up"><ArrowUpRight :size="13" /> +11.2%</span>
            <span class="foot-note">含胸片、肺功能与生化检验明细</span>
          </div>
        </div>
      </div>

      <div class="surface-card surface-card--interactive kpi-card kpi-card--rose" @click="router.push('/baseline')">
        <div class="kpi-icon kpi-icon--rose">
          <ClipboardCheck :size="24" />
        </div>
        <div class="kpi-body">
          <div class="kpi-label">问卷调查</div>
          <div class="kpi-value tabular-nums">{{ kpiTotals.quest.toLocaleString() }}</div>
          <div class="kpi-foot">
            <span class="trend-up"><ArrowUpRight :size="13" /> 98.4%</span>
            <span class="foot-note">接尘暴露史与呼吸症状结构化质控</span>
          </div>
        </div>
      </div>

      <div class="surface-card surface-card--interactive kpi-card kpi-card--cyan" @click="router.push('/baseline')">
        <div class="kpi-icon kpi-icon--cyan">
          <Leaf :size="24" />
        </div>
        <div class="kpi-body">
          <div class="kpi-label">环境监测</div>
          <div class="kpi-value tabular-nums">{{ kpiTotals.env }}</div>
          <div class="kpi-foot">
            <span class="trend-cyan">均值合格率 96.5%</span>
            <span class="foot-note">井下总粉尘/呼尘/噪声历年批次</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Main 3-Column Interactive Visualization Stage -->
    <section class="main-stage">
      <!-- Left Column: Bio-sample Ranking -->
      <div class="surface-card panel-card">
        <div class="panel-header">
          <div class="panel-title-wrap">
            <span class="accent-bar accent-bar--blue"></span>
            <h3 class="panel-title">各矿区生物样本数</h3>
          </div>
          <span class="panel-count">共 {{ scaledMines.length }} 个站点</span>
        </div>

        <div class="rank-list">
          <div
            v-for="(item, index) in bioRanked"
            :key="item.id"
            class="rank-item"
            :class="{ 'rank-item--selected': item.id === selectedMineId }"
            @click="selectMine(item.id)"
          >
            <div class="rank-top">
              <div class="rank-left">
                <span class="rank-badge" :class="`rank-badge--${index < 3 ? index + 1 : 'rest'}`">
                  {{ index + 1 }}
                </span>
                <span class="rank-name">{{ item.name }}</span>
              </div>
              <span class="rank-num tabular-nums">{{ item.scaledBio.toLocaleString() }}</span>
            </div>
            <div class="progress-track">
              <div
                class="progress-fill"
                :style="{
                  width: `${Math.max(12, Math.round((item.scaledBio / maxBio) * 100))}%`,
                  backgroundColor: item.color
                }"
              ></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Center Column: Interactive Jincheng GIS Map + Floating Glass Inspector -->
      <div class="surface-card map-panel">
        <!-- Floating Selected Mine Inspector Card -->
        <div class="mine-inspector">
          <div class="inspector-head">
            <div style="min-width: 0; flex: 1">
              <div class="inspector-title-row">
                <span class="inspector-dot" :style="{ backgroundColor: selectedMine.color }"></span>
                <h4 class="inspector-name">{{ selectedMine.name }}</h4>
              </div>
              <span class="inspector-district" :title="`${selectedMine.district} · ${selectedMine.summary}`">
                {{ selectedMine.district }} · {{ selectedMine.summary }}
              </span>
            </div>
            <button class="inspector-more-btn" @click="openMineDrawer()">
              <span>档案</span>
              <ChevronRight :size="14" />
            </button>
          </div>

          <div class="inspector-orgs">
            <div class="org-row">
              <Building2 :size="14" class="org-icon" />
              <span class="org-label">煤矿工人</span>
              <span class="org-val tabular-nums" style="color: #d97706">{{ selectedMine.activeWorkers.toLocaleString() }} 人</span>
            </div>
            <div class="org-row">
              <Building2 :size="14" class="org-icon" />
              <span class="org-label">依托医院</span>
              <span class="org-val">{{ selectedMine.hospital }}</span>
            </div>
            <div class="org-row">
              <ShieldCheck :size="14" class="org-icon" />
              <span class="org-label">数据保存</span>
              <span class="org-val">{{ selectedMine.custodian }}</span>
            </div>
          </div>

          <div class="inspector-metrics">
            <div class="mini-metric">
              <span class="mini-label">🧬 生物样本数</span>
              <span class="mini-val tabular-nums">{{ selectedMine.scaledBio.toLocaleString() }}</span>
            </div>
            <div class="mini-metric">
              <span class="mini-label">🏥 体检报告数</span>
              <span class="mini-val tabular-nums">{{ selectedMine.scaledExam.toLocaleString() }}</span>
            </div>
            <div class="mini-metric">
              <span class="mini-label">📋 问卷调查数</span>
              <span class="mini-val tabular-nums">{{ selectedMine.scaledQuest.toLocaleString() }}</span>
            </div>
            <div class="mini-metric">
              <span class="mini-label">🌿 环境监测</span>
              <span class="mini-val mini-val--emerald tabular-nums">
                {{ selectedMine.scaledEnvBatches }}份
              </span>
              <div class="year-tags" v-if="selectedYear === 'ALL'">
                ({{ selectedMine.envYears.join(',') }})
              </div>
            </div>
          </div>
        </div>

        <!-- ECharts Geo Map Canvas -->
        <div ref="mapRef" class="echarts-map-canvas"></div>

        <!-- Map Footer Pill -->
        <div class="map-footer-bar">
          <span class="map-hint-pill">
            {{ activeCohort === 'both' ? '山西省行政区划 GIS 地图 · 点击站点切换队列明细' : activeCohort === 'laojunying' ? '太原市行政区划 GIS 地图 · 老军营社区定位' : '长治市行政区划 GIS 地图 · 潞安煤矿联动明细' }}
          </span>
        </div>
      </div>

      <!-- Right Column: Split Cards (Exam Reports + Environment Qualification Rate) -->
      <div class="right-col">
        <!-- Top: Exam Reports Ranking -->
        <div class="surface-card panel-card panel-card--half">
          <div class="panel-header">
            <div class="panel-title-wrap">
              <span class="accent-bar accent-bar--indigo"></span>
              <h3 class="panel-title">各矿区体检报告数</h3>
            </div>
            <span class="panel-count">共 {{ scaledMines.length }} 个站点</span>
          </div>

          <div class="rank-list rank-list--compact">
            <div
              v-for="(item, index) in examRanked"
              :key="item.id"
              class="rank-item rank-item--compact"
              :class="{ 'rank-item--selected': item.id === selectedMineId }"
              @click="selectMine(item.id)"
            >
              <div class="rank-top">
                <div class="rank-left">
                  <span class="rank-badge" :class="`rank-badge--${index < 3 ? index + 1 : 'rest'}`">
                    {{ index + 1 }}
                  </span>
                  <span class="rank-name">{{ item.name }}</span>
                </div>
                <span class="rank-num tabular-nums">{{ item.scaledExam.toLocaleString() }}</span>
              </div>
              <div class="progress-track">
                <div
                  class="progress-fill"
                  :style="{
                    width: `${Math.max(12, Math.round((item.scaledExam / maxExam) * 100))}%`,
                    background: index === 0 ? '#3b82f6' : item.id === selectedMineId ? '#10b981' : '#60a5fa'
                  }"
                ></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Bottom: Mine Environmental Qualification Rate -->
        <div class="surface-card panel-card panel-card--half">
          <div class="panel-header">
            <div class="panel-title-wrap">
              <span class="accent-bar accent-bar--emerald"></span>
              <h3 class="panel-title">矿井环境检测合格率</h3>
            </div>
            <span class="panel-count">粉尘/噪声综合达标</span>
          </div>

          <div class="rank-list rank-list--compact">
            <div
              v-for="item in envRanked"
              :key="item.id"
              class="env-item"
              :class="{ 'rank-item--selected': item.id === selectedMineId }"
              @click="selectMine(item.id)"
            >
              <div class="env-top">
                <div class="env-name-group">
                  <span class="env-name">{{ item.shortName }}</span>
                  <span class="dust-tag">呼尘均值 {{ item.dustLevelAvg }} mg/m³</span>
                </div>
                <span
                  class="env-rate tabular-nums"
                  :class="{ 'env-rate--warn': item.envPassRate < 95 }"
                >
                  {{ item.envPassRate }}%
                </span>
              </div>
              <div class="progress-track">
                <div
                  class="progress-fill"
                  :style="{
                    width: `${item.envPassRate}%`,
                    background:
                      item.envPassRate >= 95
                        ? 'linear-gradient(90deg, #34d399, #10b981)'
                        : 'linear-gradient(90deg, #fbbf24, #f59e0b)'
                  }"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Mine Comprehensive Profile Drawer -->
    <el-drawer
      v-model="drawerVisible"
      :title="`${selectedMine.name} · 队列健康与样本资产全览`"
      size="520px"
    >
      <div class="drawer-content">
        <div class="drawer-meta-grid">
          <div class="drawer-stat">
            <span class="d-label">在册队列矿工</span>
            <strong class="d-val tabular-nums">{{ selectedMine.activeWorkers.toLocaleString() }} 人</strong>
          </div>
          <div class="drawer-stat">
            <span class="d-label">重点高危预警</span>
            <strong class="d-val d-val--rose tabular-nums">{{ selectedMine.highRiskCount }} 人</strong>
          </div>
          <div class="drawer-stat">
            <span class="d-label">呼吸性粉尘均值</span>
            <strong class="d-val tabular-nums">{{ selectedMine.dustLevelAvg }} mg/m³</strong>
          </div>
          <div class="drawer-stat">
            <span class="d-label">建库起始年份</span>
            <strong class="d-val tabular-nums">{{ selectedMine.establishedYear }} 年</strong>
          </div>
        </div>

        <div class="drawer-section">
          <h4>近五年体检报告与样本入库增长趋势</h4>
          <div ref="drawerChartRef" class="drawer-chart"></div>
        </div>

        <div class="drawer-actions">
          <el-button type="primary" @click="router.push('/baseline')">
            查看该矿区基线与样本库
          </el-button>
          <el-button @click="router.push('/risk')">
            进入职业病风险分层
          </el-button>
        </div>
      </div>
    </el-drawer>
  </div>
</template>

<style scoped>
.dashboard-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* Hero Banner */
.hero-banner {
  background: linear-gradient(120deg, #1d4ed8 0%, #2563eb 52%, #0891b2 100%);
  border-radius: 16px;
  padding: 18px 24px;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 14px 16px;
  position: relative;
  overflow: hidden;
  box-shadow: 0 10px 26px -6px rgba(37, 99, 235, 0.35);
}

.hero-banner::after {
  content: '';
  position: absolute;
  right: -60px;
  top: -80px;
  width: 280px;
  height: 280px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.16) 0%, transparent 70%);
  pointer-events: none;
}

.hero-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.hero-icon-box {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.28);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.hero-title-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.hero-title {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 0.4px;
}

.live-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.18);
  border: 1px solid rgba(255, 255, 255, 0.25);
}

.live-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #4ade80;
  box-shadow: 0 0 8px #4ade80;
}

.hero-sub {
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.84);
  margin-top: 4px;
}

.hero-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  z-index: 2;
}

.year-segmented {
  display: flex;
  background: rgba(15, 23, 42, 0.22);
  padding: 3px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.16);
}

.year-btn {
  border: none;
  background: transparent;
  color: rgba(255, 255, 255, 0.82);
  font-size: 12px;
  font-weight: 600;
  padding: 5px 11px;
  border-radius: 7px;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.18s ease, color 0.18s ease, box-shadow 0.18s ease;
}

.year-btn:hover {
  color: #ffffff;
}

.year-btn--active {
  background: #ffffff;
  color: #1d4ed8;
  font-weight: 600;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.16);
}

.export-btn {
  height: 34px;
  padding: 0 14px;
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  background: rgba(255, 255, 255, 0.15);
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.export-btn:hover {
  background: rgba(255, 255, 255, 0.26);
}

/* Cohort Filter Bar */
.cohort-filter-bar {
  padding: 10px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.cfb-left {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.cfb-label {
  font-size: 13px;
  font-weight: 700;
  color: #334155;
}
.cfb-meta {
  font-size: 12px;
  color: #64748b;
}

/* KPI Grid */
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.kpi-card {
  padding: 18px 20px;
  display: flex;
  align-items: center;
  gap: 16px;
  position: relative;
  overflow: hidden;
  cursor: pointer;
}

.kpi-card::before {
  content: '';
  position: absolute;
  right: -22px;
  top: -22px;
  width: 88px;
  height: 88px;
  border-radius: 50%;
  opacity: 0.14;
}

.kpi-card--emerald::before {
  background: #10b981;
}
.kpi-card--amber::before {
  background: #f59e0b;
}
.kpi-card--rose::before {
  background: #f43f5e;
}
.kpi-card--cyan::before {
  background: #06b6d4;
}

.kpi-icon {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.kpi-icon--emerald {
  background: #ecfdf5;
  color: #059669;
}
.kpi-icon--amber {
  background: #fffbeb;
  color: #d97706;
}
.kpi-icon--rose {
  background: #fff1f2;
  color: #e11d48;
}
.kpi-icon--cyan {
  background: #ecfeff;
  color: #0891b2;
}

.kpi-body {
  flex: 1;
  min-width: 0;
}

.kpi-label {
  font-size: 12.5px;
  font-weight: 600;
  color: #64748b;
}

.kpi-value {
  font-size: 28px;
  font-weight: 800;
  color: #0f172a;
  line-height: 1.25;
  margin-top: 2px;
}

.kpi-foot {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
  font-size: 11.5px;
}

.trend-up {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  color: #059669;
  font-weight: 700;
  background: #ecfdf5;
  padding: 1px 6px;
  border-radius: 999px;
}

.trend-cyan {
  color: #0284c7;
  font-weight: 700;
  background: #e0f2fe;
  padding: 1px 6px;
  border-radius: 999px;
}

.foot-note {
  color: #94a3b8;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Main 3-Column Stage */
.main-stage {
  display: grid;
  grid-template-columns: 300px 1fr 320px;
  gap: 16px;
  min-height: 540px;
}

.panel-card {
  padding: 16px 16px 12px;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.panel-card--half {
  height: 266px;
}

.right-col {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
  flex-shrink: 0;
}

.panel-title-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
}

.accent-bar {
  width: 4px;
  height: 16px;
  border-radius: 999px;
}

.accent-bar--blue {
  background: #2563eb;
}
.accent-bar--indigo {
  background: #4f46e5;
}
.accent-bar--emerald {
  background: #10b981;
}

.panel-title {
  font-size: 14.5px;
  font-weight: 700;
  color: #0f172a;
}

.panel-count {
  font-size: 11.5px;
  color: #94a3b8;
}

/* Ranking Lists */
.rank-list {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-right: 4px;
}

.rank-list--compact {
  gap: 6px;
}

.rank-item,
.env-item {
  padding: 9px 11px;
  border-radius: 11px;
  border: 1px solid transparent;
  background: #f8fafc;
  cursor: pointer;
  transition: all 0.18s ease;
}

.rank-item--compact {
  padding: 7px 10px;
}

.rank-item:hover,
.env-item:hover {
  background: #f1f5f9;
}

.rank-item--selected {
  background: #eff6ff !important;
  border-color: #93c5fd;
  box-shadow: 0 2px 10px rgba(37, 99, 235, 0.08);
}

.rank-top,
.env-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 6px;
}

.rank-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.rank-badge {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  font-size: 11px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.rank-badge--1 {
  background: linear-gradient(135deg, #2563eb, #1d4ed8);
  color: #ffffff;
}
.rank-badge--2 {
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: #ffffff;
}
.rank-badge--3 {
  background: linear-gradient(135deg, #60a5fa, #3b82f6);
  color: #ffffff;
}
.rank-badge--rest {
  background: #e2e8f0;
  color: #64748b;
}

.rank-name,
.env-name {
  font-size: 13px;
  font-weight: 600;
  color: #1e293b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.rank-num {
  font-size: 14px;
  font-weight: 700;
  color: #0f172a;
}

.progress-track {
  height: 6px;
  background: #e2e8f0;
  border-radius: 999px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 0.35s ease;
}

.env-name-group {
  display: flex;
  align-items: center;
  gap: 6px;
}

.dust-tag {
  font-size: 10.5px;
  color: #64748b;
  background: #e2e8f0;
  padding: 1px 6px;
  border-radius: 4px;
}

.env-rate {
  font-size: 13.5px;
  font-weight: 700;
  color: #059669;
}

.env-rate--warn {
  color: #d97706;
}

/* Center GIS Map Panel */
.map-panel {
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-width: 0;
  background: radial-gradient(circle at 60% 55%, #ffffff 0%, #f1f6fd 100%);
}

.echarts-map-canvas {
  width: 100%;
  flex: 1;
  min-height: 490px;
}

/* Floating Glass Inspector Card */
.mine-inspector {
  position: absolute;
  top: 16px;
  left: 16px;
  width: 248px;
  z-index: 10;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(14px);
  border: 1px solid rgba(147, 197, 253, 0.65);
  border-radius: 14px;
  padding: 14px;
  box-shadow: 0 12px 30px -6px rgba(15, 23, 42, 0.12);
}

.inspector-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding-bottom: 10px;
  border-bottom: 1px dashed #e2e8f0;
}

.inspector-title-row {
  display: flex;
  align-items: center;
  gap: 7px;
}

.inspector-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
}

.inspector-name {
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.inspector-district {
  font-size: 11px;
  color: #64748b;
  margin-top: 2px;
  display: block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.inspector-more-btn {
  border: 1px solid #bfdbfe;
  background: #eff6ff;
  color: #1d4ed8;
  font-size: 11.5px;
  font-weight: 600;
  padding: 3px 8px;
  border-radius: 999px;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  cursor: pointer;
}

.inspector-more-btn:hover {
  background: #dbeafe;
}

.inspector-orgs {
  padding: 10px 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
  border-bottom: 1px dashed #e2e8f0;
}

.org-row {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
}

.org-icon {
  color: #2563eb;
  flex-shrink: 0;
}

.org-label {
  color: #64748b;
  flex-shrink: 0;
}

.org-val {
  color: #0f172a;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.inspector-metrics {
  margin-top: 10px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.mini-metric {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 9px;
  padding: 7px 8px;
  display: flex;
  flex-direction: column;
}

.mini-label {
  font-size: 11px;
  color: #64748b;
}

.mini-val {
  font-size: 15px;
  font-weight: 800;
  color: #1d4ed8;
  margin-top: 2px;
}

.mini-val--emerald {
  color: #059669;
}

.year-tags {
  font-size: 10px;
  font-weight: 600;
  color: #2563eb;
  margin-top: 1px;
}

.map-footer-bar {
  padding: 10px 16px 14px;
  display: flex;
  justify-content: center;
}

.map-hint-pill {
  font-size: 12px;
  color: #64748b;
  background: rgba(255, 255, 255, 0.85);
  border: 1px solid #e2e8f0;
  padding: 5px 16px;
  border-radius: 999px;
}

/* Drawer */
.drawer-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.drawer-meta-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.drawer-stat {
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.d-label {
  font-size: 12px;
  color: #64748b;
}

.d-val {
  font-size: 18px;
  color: #0f172a;
}

.d-val--rose {
  color: #e11d48;
}

.drawer-section h4 {
  font-size: 14px;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 10px;
}

.drawer-chart {
  width: 100%;
  height: 260px;
}

.drawer-actions {
  display: flex;
  gap: 12px;
}

@media (max-width: 1480px) {
  .main-stage {
    grid-template-columns: 240px 1fr 260px;
  }
  .mine-inspector {
    width: 224px;
    padding: 12px;
  }
  .kpi-value {
    font-size: 24px;
  }
}

@media (max-width: 1200px) {
  .kpi-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }
  .main-stage {
    grid-template-columns: 1fr 1fr;
    min-height: auto;
  }
  .map-panel {
    grid-column: 1 / -1;
    order: -1;
    min-height: 480px;
  }
  .right-col {
    display: flex;
    flex-direction: column;
  }
}

@media (max-width: 860px) {
  .main-stage {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .hero-banner {
    flex-direction: column;
    align-items: flex-start;
    padding: 14px 16px;
    gap: 12px;
  }
  .hero-icon-box {
    width: 40px;
    height: 40px;
  }
  .hero-title {
    font-size: 17px;
  }
  .hero-sub {
    font-size: 11.5px;
    line-height: 1.45;
  }
  .hero-actions {
    width: 100%;
    flex-wrap: wrap;
    gap: 8px;
  }
  .year-segmented {
    max-width: 100%;
    overflow-x: auto;
  }
  .year-btn {
    padding: 4px 9px;
    font-size: 11.5px;
    white-space: nowrap;
  }
  .kpi-card {
    padding: 12px 14px;
    gap: 10px;
  }
  .kpi-icon {
    width: 40px;
    height: 40px;
    border-radius: 10px;
  }
  .kpi-value {
    font-size: 21px;
  }
  .foot-note {
    display: none;
  }
  .map-panel {
    padding: 12px;
    gap: 10px;
  }
  .echarts-map-canvas {
    min-height: 280px;
    height: 280px;
    order: 1;
  }
  .mine-inspector {
    position: static;
    width: 100%;
    order: 2;
    box-shadow: none;
  }
  .map-footer-bar {
    order: 3;
    padding: 4px 0;
  }
  .map-hint-pill {
    font-size: 11px;
    text-align: center;
    border-radius: 10px;
  }
  .panel-card--half {
    height: auto;
    max-height: 320px;
  }
}
</style>
