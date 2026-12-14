<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import * as echarts from 'echarts'
import { chartTheme } from '@/theme'
import {
  EXAM_YEARS,
  EXAM_OVERVIEW,
  YEARLY_HEADCOUNT,
  DEMOGRAPHICS_2024,
  DISEASE_TRENDS,
  GENDER_COMPARISON_2024,
  AGE_STRATIFICATION_2024,
  JOB_DISEASE_MATRIX_2024,
  INDICATOR_ABNORMAL_TABLE,
  KEY_FINDINGS
} from '@/mock/examSummaryData'
import { Download, Users, Activity, HeartPulse, AlertTriangle, FileText } from 'lucide-vue-next'
import { ElMessage } from 'element-plus'

// Interactive controls
const trendFilter = ref<'all' | 'high' | 'occupational'>('all')
const demoTab = ref<'yearly' | 'age' | 'service' | 'job'>('yearly')
const stratTab = ref<'gender' | 'age'>('gender')
const jobDiseaseKey = ref<'overweight' | 'obese' | 'bp' | 'glucose' | 'nodule' | 'rbc'>('bp')
const indicatorGroup = ref('ALL')

const jobDiseaseOptions = [
  { key: 'bp', label: '单次血压异常', color: '#EF4444' },
  { key: 'overweight', label: '超重', color: '#2563EB' },
  { key: 'obese', label: '肥胖', color: '#F59E0B' },
  { key: 'rbc', label: '红细胞计数异常', color: '#8B5CF6' },
  { key: 'glucose', label: '尿糖异常', color: '#06B6D4' },
  { key: 'nodule', label: '肺结节', color: '#EC4899' }
] as const

const indicatorGroups = ['ALL', '常规检查', '血常规', '尿常规', '生化检查', '心电图', '肺功能']

const filteredIndicators = computed(() =>
  indicatorGroup.value === 'ALL'
    ? INDICATOR_ABNORMAL_TABLE
    : INDICATOR_ABNORMAL_TABLE.filter((r) => r.group === indicatorGroup.value)
)

// Chart refs
const trendRef = ref<HTMLDivElement | null>(null)
const demoRef = ref<HTMLDivElement | null>(null)
const stratRef = ref<HTMLDivElement | null>(null)
const jobRef = ref<HTMLDivElement | null>(null)

let trendChart: echarts.ECharts | null = null
let demoChart: echarts.ECharts | null = null
let stratChart: echarts.ECharts | null = null
let jobChart: echarts.ECharts | null = null

function renderTrendChart() {
  if (!trendRef.value) return
  trendChart ??= echarts.init(trendRef.value, chartTheme())
  const list =
    trendFilter.value === 'high'
      ? DISEASE_TRENDS.slice(0, 4)
      : trendFilter.value === 'occupational'
        ? DISEASE_TRENDS.slice(4)
        : DISEASE_TRENDS

  trendChart.setOption(
    {
      tooltip: {
        trigger: 'axis',
        valueFormatter: (v: any) => `${v}%`
      },
      legend: { bottom: 0, icon: 'circle', itemWidth: 8, itemHeight: 8, textStyle: { fontSize: 11.5 } },
      grid: { top: 20, left: 46, right: 20, bottom: 52 },
      xAxis: { type: 'category', data: [...EXAM_YEARS], boundaryGap: false },
      yAxis: { type: 'value', name: '检出率(%)', axisLabel: { formatter: '{value}%' } },
      series: list.map((d) => ({
        name: d.name,
        type: 'line',
        smooth: true,
        symbolSize: 7,
        lineStyle: { width: 2.5, color: d.color },
        itemStyle: { color: d.color },
        data: d.rates
      }))
    },
    true
  )
}

function renderDemoChart() {
  if (!demoRef.value) return
  demoChart ??= echarts.init(demoRef.value, chartTheme())

  if (demoTab.value === 'yearly') {
    demoChart.setOption(
      {
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        legend: { bottom: 0, icon: 'roundRect', itemWidth: 10, itemHeight: 8 },
        grid: { top: 24, left: 54, right: 16, bottom: 42 },
        xAxis: { type: 'category', data: YEARLY_HEADCOUNT.map((d) => `${d.year}年`) },
        yAxis: { type: 'value', name: '人次' },
        series: [
          {
            name: '男性',
            type: 'bar',
            stack: 'total',
            barWidth: 28,
            itemStyle: { color: '#2563EB', borderRadius: [0, 0, 4, 4] },
            data: YEARLY_HEADCOUNT.map((d) => d.male)
          },
          {
            name: '女性',
            type: 'bar',
            stack: 'total',
            barWidth: 28,
            itemStyle: { color: '#F59E0B', borderRadius: [6, 6, 0, 0] },
            label: {
              show: true,
              position: 'top',
              fontSize: 11,
              fontWeight: 600,
              formatter: (p: any) => YEARLY_HEADCOUNT[p.dataIndex].total.toLocaleString()
            },
            data: YEARLY_HEADCOUNT.map((d) => d.female)
          }
        ]
      },
      true
    )
  } else if (demoTab.value === 'age' || demoTab.value === 'service') {
    const src = demoTab.value === 'age' ? DEMOGRAPHICS_2024.ageGroups : DEMOGRAPHICS_2024.serviceYears
    const palette = ['#0EA5E9', '#2563EB', '#F59E0B', '#10B981']
    demoChart.setOption(
      {
        tooltip: { trigger: 'item', formatter: '{b}: {c} 人 ({d}%)' },
        legend: { bottom: 0, icon: 'circle', itemWidth: 8 },
        series: [
          {
            type: 'pie',
            radius: ['46%', '72%'],
            center: ['50%', '45%'],
            itemStyle: { borderRadius: 6, borderColor: 'transparent', borderWidth: 2 },
            label: { formatter: '{b}\n{d}%', fontSize: 12 },
            color: palette,
            data: src.map((d) => ({ name: d.name, value: d.count }))
          }
        ]
      },
      true
    )
  } else {
    const topJobs = DEMOGRAPHICS_2024.jobTypes.slice(0, 7).reverse()
    demoChart.setOption(
      {
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
        grid: { top: 10, left: 118, right: 48, bottom: 24 },
        xAxis: { type: 'value', axisLabel: { formatter: '{value}%' } },
        yAxis: { type: 'category', data: topJobs.map((j) => j.name) },
        series: [
          {
            type: 'bar',
            barWidth: 14,
            itemStyle: { color: '#0D9488', borderRadius: [0, 6, 6, 0] },
            label: { show: true, position: 'right', formatter: '{c}%', fontSize: 11 },
            data: topJobs.map((j) => j.pct)
          }
        ]
      },
      true
    )
  }
}

function renderStratChart() {
  if (!stratRef.value) return
  stratChart ??= echarts.init(stratRef.value, chartTheme())

  if (stratTab.value === 'gender') {
    stratChart.setOption(
      {
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, valueFormatter: (v: any) => `${v}%` },
        legend: { bottom: 0, icon: 'roundRect', itemWidth: 10, itemHeight: 8 },
        grid: { top: 20, left: 46, right: 16, bottom: 44 },
        xAxis: {
          type: 'category',
          data: GENDER_COMPARISON_2024.map((d) => d.disease),
          axisLabel: { interval: 0, rotate: 18, fontSize: 11 }
        },
        yAxis: { type: 'value', name: '检出率(%)', axisLabel: { formatter: '{value}%' } },
        series: [
          {
            name: '男性 (2024)',
            type: 'bar',
            barMaxWidth: 16,
            itemStyle: { color: '#2563EB', borderRadius: [4, 4, 0, 0] },
            data: GENDER_COMPARISON_2024.map((d) => d.male)
          },
          {
            name: '女性 (2024)',
            type: 'bar',
            barMaxWidth: 16,
            itemStyle: { color: '#EC4899', borderRadius: [4, 4, 0, 0] },
            data: GENDER_COMPARISON_2024.map((d) => d.female)
          }
        ]
      },
      true
    )
  } else {
    stratChart.setOption(
      {
        tooltip: { trigger: 'axis', valueFormatter: (v: any) => `${v}%` },
        legend: { bottom: 0, icon: 'circle', itemWidth: 8, textStyle: { fontSize: 11 } },
        grid: { top: 20, left: 46, right: 20, bottom: 50 },
        xAxis: { type: 'category', data: AGE_STRATIFICATION_2024.groups },
        yAxis: { type: 'value', name: '检出率(%)', axisLabel: { formatter: '{value}%' } },
        series: AGE_STRATIFICATION_2024.series.map((s) => ({
          name: s.name,
          type: 'line',
          smooth: true,
          symbolSize: 7,
          lineStyle: { width: 2.3, color: s.color },
          itemStyle: { color: s.color },
          data: s.data
        }))
      },
      true
    )
  }
}

function renderJobChart() {
  if (!jobRef.value) return
  jobChart ??= echarts.init(jobRef.value, chartTheme())
  const meta = jobDiseaseOptions.find((o) => o.key === jobDiseaseKey.value) || jobDiseaseOptions[0]
  const sorted = [...JOB_DISEASE_MATRIX_2024].sort((a, b) => a[jobDiseaseKey.value] - b[jobDiseaseKey.value])

  jobChart.setOption(
    {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: any) => {
          const idx = params[0].dataIndex
          const row = sorted[idx]
          return `<b>${row.job}</b><br/>2024受检人数：${row.n.toLocaleString()} 人<br/>${meta.label}检出率：<b>${row[jobDiseaseKey.value]}%</b>`
        }
      },
      grid: { top: 10, left: 118, right: 52, bottom: 20 },
      xAxis: { type: 'value', axisLabel: { formatter: '{value}%' } },
      yAxis: { type: 'category', data: sorted.map((r) => r.job), axisLabel: { fontSize: 11.5 } },
      series: [
        {
          type: 'bar',
          barWidth: 15,
          itemStyle: { color: meta.color, borderRadius: [0, 6, 6, 0] },
          label: { show: true, position: 'right', formatter: '{c}%', fontSize: 11.5, fontWeight: 600 },
          data: sorted.map((r) => r[jobDiseaseKey.value])
        }
      ]
    },
    true
  )
}

function exportSummary() {
  ElMessage.success('已导出《潞安煤业职工 2020-2024 年度健康体检汇总分析简报.xlsx》')
}

let chartRo: ResizeObserver | null = null
const onResize = () => {
  trendChart?.resize()
  demoChart?.resize()
  stratChart?.resize()
  jobChart?.resize()
}

watch(trendFilter, renderTrendChart)
watch(demoTab, renderDemoChart)
watch(stratTab, renderStratChart)
watch(jobDiseaseKey, renderJobChart)

onMounted(() => {
  nextTick(() => {
    renderTrendChart()
    renderDemoChart()
    renderStratChart()
    renderJobChart()
    chartRo = new ResizeObserver(onResize)
    ;[trendRef.value, demoRef.value, stratRef.value, jobRef.value].forEach((el) => el && chartRo?.observe(el))
  })
  window.addEventListener('resize', onResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  chartRo?.disconnect()
  trendChart?.dispose()
  demoChart?.dispose()
  stratChart?.dispose()
  jobChart?.dispose()
})
</script>

<template>
  <div class="exam-page">
    <!-- Top Banner -->
    <section class="page-head">
      <div>
        <div class="eyebrow">
          <FileText :size="14" />
          <span>数据来源：《潞安煤业工人 2020-2024 年度健康体检结果总结报告》</span>
        </div>
        <h1>潞安煤业职工 2020–2024 年体检汇总分析</h1>
        <p>
          覆盖常规检查、血常规、尿常规、生化谷丙转氨酶(ALT)、肺功能、心电图、胸片、肝胆胰脾肾彩超与纯音听阈 6 大体检模块
        </p>
      </div>
      <button class="btn-export" @click="exportSummary">
        <Download :size="15" />
        <span>导出汇总报表</span>
      </button>
    </section>

    <!-- 4 KPI Overview Cards -->
    <section class="kpi-grid">
      <div class="surface-card kpi-card kpi-card--hero">
        <div class="kpi-top">
          <span>5年累计体检总人次</span>
          <Users :size="18" />
        </div>
        <div class="kpi-val tabular-nums">
          {{ EXAM_OVERVIEW.totalPersonTimes.toLocaleString() }}<small>人次</small>
        </div>
        <div class="kpi-sub">
          男 {{ EXAM_OVERVIEW.maleTotal.toLocaleString() }} ({{ EXAM_OVERVIEW.maleRatio }}%) · 女
          {{ EXAM_OVERVIEW.femaleTotal.toLocaleString() }} ({{ EXAM_OVERVIEW.femaleRatio }}%)
        </div>
      </div>

      <div class="surface-card kpi-card">
        <div class="kpi-top">
          <span>2024年 BMI 异常率</span>
          <Activity :size="18" class="ic-blue" />
        </div>
        <div class="kpi-val tabular-nums">63.67<small>%</small></div>
        <div class="kpi-sub">
          超重 <b>34.84%</b> · 肥胖 <b class="warn-txt">27.69%</b> (国标 16.4%)
        </div>
      </div>

      <div class="surface-card kpi-card">
        <div class="kpi-top">
          <span>2024年 单次血压异常</span>
          <HeartPulse :size="18" class="ic-rose" />
        </div>
        <div class="kpi-val tabular-nums">31.29<small>%</small></div>
        <div class="kpi-sub">
          较 2020 年 <b class="warn-txt">+8.16%</b> · 51-60岁达 48.42%
        </div>
      </div>

      <div class="surface-card kpi-card">
        <div class="kpi-top">
          <span>2024年 红细胞计数异常</span>
          <AlertTriangle :size="18" class="ic-violet" />
        </div>
        <div class="kpi-val tabular-nums">26.75<small>%</small></div>
        <div class="kpi-sub">
          较 2020 年 <b class="warn-txt">+8.68%</b> · 21-30岁最高 35.13%
        </div>
      </div>
    </section>

    <!-- Charts Row 1 -->
    <section class="chart-row">
      <div class="surface-card panel">
        <div class="panel-head">
          <div>
            <h3>2020–2024 重点疾病检出率演变趋势</h3>
            <span class="muted">血压异常、肥胖与红细胞计数异常呈显著上升态势</span>
          </div>
          <div class="seg">
            <button :class="{ on: trendFilter === 'all' }" @click="trendFilter = 'all'">全部8项</button>
            <button :class="{ on: trendFilter === 'high' }" @click="trendFilter = 'high'">高发代谢/血常规</button>
            <button :class="{ on: trendFilter === 'occupational' }" @click="trendFilter = 'occupational'">呼吸/听力/尿糖</button>
          </div>
        </div>
        <div ref="trendRef" class="chart-box"></div>
      </div>

      <div class="surface-card panel">
        <div class="panel-head">
          <div>
            <h3>体检人群规模与结构分布</h3>
            <span class="muted">主力年龄 31-40 岁 (42%) · 11-20 年工龄占 46.4%</span>
          </div>
          <div class="seg">
            <button :class="{ on: demoTab === 'yearly' }" @click="demoTab = 'yearly'">历年人次</button>
            <button :class="{ on: demoTab === 'age' }" @click="demoTab = 'age'">年龄结构</button>
            <button :class="{ on: demoTab === 'service' }" @click="demoTab = 'service'">工龄结构</button>
            <button :class="{ on: demoTab === 'job' }" @click="demoTab = 'job'">主要工种</button>
          </div>
        </div>
        <div ref="demoRef" class="chart-box"></div>
      </div>
    </section>

    <!-- Charts Row 2 -->
    <section class="chart-row">
      <div class="surface-card panel">
        <div class="panel-head">
          <div>
            <h3>2024年 人群分层检出率分析</h3>
            <span class="muted">男性各项检出率均高于女性；血压/肺结节/听力随年龄陡增</span>
          </div>
          <div class="seg">
            <button :class="{ on: stratTab === 'gender' }" @click="stratTab = 'gender'">性别对比</button>
            <button :class="{ on: stratTab === 'age' }" @click="stratTab = 'age'">年龄段趋势</button>
          </div>
        </div>
        <div ref="stratRef" class="chart-box"></div>
      </div>

      <div class="surface-card panel">
        <div class="panel-head">
          <div>
            <h3>2024年 各工种疾病风险排行</h3>
            <span class="muted">切换病种查看高危作业岗位分布</span>
          </div>
          <el-select v-model="jobDiseaseKey" size="small" style="width: 150px">
            <el-option v-for="o in jobDiseaseOptions" :key="o.key" :label="o.label" :value="o.key" />
          </el-select>
        </div>
        <div ref="jobRef" class="chart-box"></div>
      </div>
    </section>

    <!-- Key Findings Cards -->
    <section class="findings-grid">
      <div v-for="f in KEY_FINDINGS" :key="f.title" class="surface-card finding-card">
        <div class="finding-head">
          <el-tag :type="f.type as any" size="small" effect="light">{{ f.tag }}</el-tag>
          <h4>{{ f.title }}</h4>
        </div>
        <p>{{ f.desc }}</p>
      </div>
    </section>

    <!-- Table 3: Detailed 5-Year Abnormal Indicators -->
    <section class="surface-card table-panel">
      <div class="panel-head">
        <div>
          <h3>2020–2024 主要体检指标异常检出率汇总明细（表3精要）</h3>
          <span class="muted">按检查大类筛选对比五年变化及 2024 年实际异常检出人次</span>
        </div>
        <div class="seg">
          <button
            v-for="g in indicatorGroups"
            :key="g"
            :class="{ on: indicatorGroup === g }"
            @click="indicatorGroup = g"
          >
            {{ g === 'ALL' ? '全部指标' : g }}
          </button>
        </div>
      </div>

      <el-table :data="filteredIndicators" stripe style="width: 100%; margin-top: 8px">
        <el-table-column prop="group" label="检查类别" width="110">
          <template #default="{ row }">
            <el-tag size="small" type="info" effect="plain">{{ row.group }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="item" label="体检指标项" min-width="210" />
        <el-table-column prop="y2020" label="2020年" width="100" align="right" />
        <el-table-column prop="y2021" label="2021年" width="100" align="right" />
        <el-table-column prop="y2022" label="2022年" width="100" align="right" />
        <el-table-column prop="y2023" label="2023年" width="100" align="right" />
        <el-table-column prop="y2024" label="2024年" width="110" align="right">
          <template #default="{ row }">
            <span
              class="rate-badge tabular-nums"
              :class="`rate-badge--${row.level}`"
            >
              {{ row.y2024 }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="2024异常人次" width="130" align="right">
          <template #default="{ row }">
            <span class="tabular-nums" style="font-weight: 600">{{ row.count2024.toLocaleString() }}</span>
          </template>
        </el-table-column>
      </el-table>
    </section>
  </div>
</template>

<style scoped>
.exam-page {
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
  line-height: 1.2;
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

.btn-export:hover {
  filter: brightness(1.1);
}

/* KPI Grid */
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}

.kpi-card {
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

.kpi-card--hero {
  background: var(--hero-bg);
  color: var(--hero-ink);
  border-color: transparent;
}

.kpi-card--hero .kpi-top,
.kpi-card--hero .kpi-sub,
.kpi-card--hero small {
  color: var(--hero-sub);
}

.kpi-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  font-weight: 500;
  color: var(--ink-3);
}

.ic-blue { color: #2563eb; }
.ic-rose { color: #ef4444; }
.ic-violet { color: #8b5cf6; }

.kpi-val {
  font-size: 30px;
  font-weight: 700;
  line-height: 1.05;
}

.kpi-val small {
  font-size: 13px;
  font-weight: 500;
  color: var(--ink-3);
  margin-left: 4px;
}

.kpi-sub {
  font-size: 12px;
  color: var(--ink-3);
}

.warn-txt {
  color: #ef4444;
}

/* Charts */
.chart-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.panel {
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}

.panel-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;
  flex-wrap: wrap;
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
  height: 310px;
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
  padding: 4px 10px;
  border-radius: 7px;
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-3);
  white-space: nowrap;
  transition: background-color 0.15s, color 0.15s, box-shadow 0.15s;
}

.seg button:hover {
  color: var(--ink);
}

.seg button.on {
  background: var(--surface);
  color: var(--ink);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08), 0 0 0 1px var(--line);
}

/* Findings */
.findings-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
}

.finding-card {
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.finding-head {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.finding-head h4 {
  font-size: 14.5px;
  font-weight: 650;
}

.finding-card p {
  font-size: 13px;
  line-height: 1.65;
  color: var(--ink-2);
}

/* Table */
.table-panel {
  padding: 18px 20px;
  min-height: 420px;
  min-width: 0;
}

.rate-badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 999px;
  font-weight: 650;
  font-size: 12px;
}

.rate-badge--high {
  background: rgba(239, 68, 68, 0.12);
  color: #ef4444;
}

.rate-badge--mid {
  background: rgba(245, 158, 11, 0.14);
  color: #d97706;
}

.rate-badge--low {
  background: rgba(16, 185, 129, 0.14);
  color: #059669;
}

@media (max-width: 1100px) {
  .kpi-grid { grid-template-columns: repeat(2, 1fr); }
  .chart-row, .findings-grid { grid-template-columns: 1fr; }
}

@media (max-width: 640px) {
  .kpi-grid { grid-template-columns: 1fr; }
}
</style>
