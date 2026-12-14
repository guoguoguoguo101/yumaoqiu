<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import changzhiGeoJson from '@/assets/changzhi.json'
import taiyuanGeoJson from '@/assets/taiyuan.json'
import shanxiGeoJson from '@/assets/shanxi.json'
import { getSitesByCohort, YEARLY_COHORT_MULTIPLIER, COHORT_SUMMARY_LIST } from '@/mock/data'
import { activeCohort, currentCohortMeta } from '@/cohort'
import CohortSwitcher from '@/components/CohortSwitcher.vue'
import { ArrowUpRight, ArrowRight, Download, Building2, Archive } from 'lucide-vue-next'
import { ElMessage } from 'element-plus'
import { mapPalette, chartTheme } from '@/theme'

const router = useRouter()

const selectedYear = ref('ALL')
const yearOptions = [
  { label: '全部', value: 'ALL' },
  { label: '2024', value: '2024' },
  { label: '2023', value: '2023' },
  { label: '2022', value: '2022' },
  { label: '2021', value: '2021' },
  { label: '2020', value: '2020' }
]
const selectedMineId = ref('wangzhuang')
const rankMode = ref<'workers' | 'bio' | 'exam'>('workers')
const drawerVisible = ref(false)

const factor = computed(() => YEARLY_COHORT_MULTIPLIER[selectedYear.value] ?? 1)
const cohortMeta = computed(() => currentCohortMeta())

const mines = computed(() =>
  getSitesByCohort(activeCohort.value).map((m) => ({
    ...m,
    workers: m.activeWorkers,
    bio: Math.round(m.bioSamples * factor.value),
    exam: Math.round(m.examReports * factor.value),
    quest: Math.round(m.questionnaires * factor.value),
    env: selectedYear.value === 'ALL' ? m.envBatches : m.envYears.includes(selectedYear.value.slice(-2)) ? 1 : 0
  }))
)
const sel = computed(() => mines.value.find((m) => m.id === selectedMineId.value) || mines.value[0])

const kpi = computed(() => ({
  workers: mines.value.reduce((s, m) => s + m.workers, 0),
  bio: mines.value.reduce((s, m) => s + m.bio, 0),
  exam: mines.value.reduce((s, m) => s + m.exam, 0),
  quest: mines.value.reduce((s, m) => s + m.quest, 0),
  env: mines.value.reduce((s, m) => s + m.env, 0)
}))

const kpiCards = computed(() => [
  {
    key: 'workers',
    label: activeCohort.value === 'laojunying' ? '在册社区居民' : activeCohort.value === 'luan' ? '在册煤矿工人' : '队列在册总人数',
    value: kpi.value.workers,
    unit: '人',
    delta: cohortMeta.value.region,
    spark: [52, 56, 61, 65, 70, 74, 79, 86],
    to: '/baseline'
  },
  { key: 'bio', label: '生物样本记录', value: kpi.value.bio, unit: '份', delta: '+14.8%', spark: [32, 40, 38, 52, 58, 66, 72, 84], to: '/baseline' },
  { key: 'exam', label: '2020-2024随访体检', value: kpi.value.exam, unit: '人次', delta: '查看5年汇总分析 →', spark: [40, 44, 50, 49, 60, 64, 70, 78], to: '/exam-summary' },
  { key: 'quest', label: '纵向流调问卷', value: kpi.value.quest, unit: '份', delta: '98.4% 质控率', spark: [30, 36, 42, 46, 50, 52, 61, 66], to: '/questionnaire' }
])

const getRankVal = (m: any) => (rankMode.value === 'workers' ? m.workers : rankMode.value === 'bio' ? m.bio : m.exam)
const ranked = computed(() => [...mines.value].sort((a, b) => getRankVal(b) - getRankVal(a)))
const rankMax = computed(() => Math.max(...ranked.value.map(getRankVal), 1))
const envRanked = computed(() => [...mines.value].sort((a, b) => b.envPassRate - a.envPassRate))

const mapRef = ref<HTMLDivElement | null>(null)
const drawerChartRef = ref<HTMLDivElement | null>(null)
let mapChart: echarts.ECharts | null = null
let drawerChart: echarts.ECharts | null = null

function selectMine(id: string) {
  selectedMineId.value = id
  renderMap()
}

function renderMap() {
  if (!mapChart) return
  const isMobile = window.innerWidth <= 768
  const P = mapPalette()
  const mode = activeCohort.value
  const mapName = mode === 'luan' ? 'changzhi' : mode === 'laojunying' ? 'taiyuan' : 'shanxi'
  const mapCenter =
    mode === 'luan'
      ? [112.95, 36.42]
      : mode === 'laojunying'
        ? [112.48, 37.84]
        : [112.55, 37.35]
  const mapZoom =
    mode === 'luan'
      ? isMobile ? 1.18 : 1.2
      : mode === 'laojunying'
        ? isMobile ? 1.35 : 1.45
        : isMobile ? 1.05 : 1.12

  const pts = mines.value.map((m) => ({
    name: `${m.shortName} · ${m.workers.toLocaleString()}人`,
    mineId: m.id,
    cohort: m.cohort,
    workers: m.workers,
    value: [...m.coords, m.workers],
    selected: m.id === sel.value.id,
    itemStyle: {
      color: m.cohort === 'laojunying' ? 'rgba(13,148,136,0.22)' : P.point,
      borderColor: m.cohort === 'laojunying' ? '#0d9488' : P.pointBorder,
      borderWidth: 2
    }
  }))

  const dualLines =
    mode === 'both'
      ? [
          {
            type: 'lines',
            coordinateSystem: 'geo',
            zlevel: 1,
            effect: { show: true, period: 4.5, trailLength: 0.25, symbol: 'circle', symbolSize: 5, color: '#0d9488' },
            lineStyle: { color: '#0d9488', width: 1.8, type: 'dashed', curveness: 0.22, opacity: 0.65 },
            data: [{ coords: [[112.552, 37.848], [113.065, 36.465]] }]
          }
        ]
      : []

  mapChart.setOption(
    {
      tooltip: {
        trigger: 'item',
        backgroundColor: P.tipBg,
        borderWidth: 0,
        padding: [10, 14],
        textStyle: { color: P.tipInk, fontSize: 12 },
        extraCssText: 'border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.18);',
        formatter: (p: any) => {
          const m = mines.value.find((x) => x.id === p.data?.mineId)
          if (!m) return p.name
          return `<b>${m.name}</b> <span style="opacity:.75">(${m.district})</span><br/><span style="color:#10b981">${m.cohortLabel} · ${m.summary}</span><br/>在册人数：<b>${m.workers.toLocaleString()} 人</b><br/><span style="opacity:.7">样本</span> ${m.bio.toLocaleString()} · <span style="opacity:.7">体检</span> ${m.exam.toLocaleString()}`
        }
      },
      geo: {
        map: mapName,
        roam: !isMobile,
        zoom: mapZoom,
        center: mapCenter,
        layoutCenter: isMobile ? ['50%', '50%'] : ['42%', '50%'],
        layoutSize: isMobile ? '96%' : '92%',
        scaleLimit: { min: 0.85, max: 4 },
        label: { show: true, color: P.label, fontSize: isMobile ? 10 : 11 },
        itemStyle: { areaColor: P.area, borderColor: P.border, borderWidth: 1 },
        emphasis: { label: { color: P.pointLabel }, itemStyle: { areaColor: P.hover } },
        select: { disabled: true }
      },
      series: [
        ...dualLines,
        {
          type: 'scatter',
          coordinateSystem: 'geo',
          zlevel: 2,
          symbolSize: (v: number[]) => (isMobile ? 9 : 10) + Math.sqrt(v[2]) / (isMobile ? 8 : 6.5),
          label: {
            show: !isMobile,
            formatter: '{b}',
            position: 'right',
            distance: 5,
            color: P.pointLabel,
            fontSize: 11.5,
            fontWeight: 600,
            backgroundColor: 'rgba(255,255,255,0.78)',
            padding: [3, 6],
            borderRadius: 6
          },
          data: pts.filter((p) => !p.selected)
        },
        {
          type: 'effectScatter',
          coordinateSystem: 'geo',
          zlevel: 3,
          symbolSize: 14,
          rippleEffect: { brushType: 'fill', scale: 4, period: 3.5 },
          itemStyle: { color: sel.value.cohort === 'laojunying' ? '#0d9488' : P.selected },
          label: {
            show: true,
            formatter: '{b}',
            position: 'top',
            distance: 10,
            color: P.selected === '#22d3ee' ? '#03121a' : '#fff',
            backgroundColor: sel.value.cohort === 'laojunying' ? '#0d9488' : P.selected,
            padding: [5, 10],
            borderRadius: 8,
            fontSize: 12,
            fontWeight: 600
          },
          data: pts.filter((p) => p.selected)
        }
      ]
    },
    true
  )
}

function openDrawer() {
  drawerVisible.value = true
  nextTick(() => {
    if (!drawerChartRef.value) return
    drawerChart ??= echarts.init(drawerChartRef.value, chartTheme())
    const P = mapPalette()
    const m = sel.value
    drawerChart.setOption({
      tooltip: { trigger: 'axis' },
      legend: { bottom: 0, icon: 'circle', itemWidth: 8, textStyle: { color: '#71717a' } },
      grid: { top: 16, left: 44, right: 16, bottom: 36 },
      xAxis: { type: 'category', data: ['2020', '2021', '2022', '2023', '2024'], axisLine: { lineStyle: { color: '#e4e4e7' } }, axisLabel: { color: '#71717a' } },
      yAxis: { type: 'value', splitLine: { lineStyle: { color: '#f1f1ee' } }, axisLabel: { color: '#a1a1aa' } },
      series: [
        { name: '体检报告', type: 'bar', barWidth: 14, itemStyle: { color: P.barA, borderRadius: 4 }, data: [0.17, 0.19, 0.2, 0.22, 0.22].map((r) => Math.round(m.examReports * r)) },
        { name: '生物样本', type: 'bar', barWidth: 14, itemStyle: { color: P.barB, borderRadius: 4 }, data: [0.16, 0.19, 0.21, 0.22, 0.22].map((r) => Math.round(m.bioSamples * r)) }
      ]
    })
  })
}

function sparkPath(vals: number[]) {
  const w = 96, h = 32, max = Math.max(...vals), min = Math.min(...vals)
  return vals.map((v, i) => `${i ? 'L' : 'M'}${(i / (vals.length - 1)) * w},${h - ((v - min) / (max - min || 1)) * h}`).join(' ')
}

let mapRo: ResizeObserver | null = null
const onResize = () => { mapChart?.resize(); drawerChart?.resize() }
watch(selectedYear, renderMap)
watch(activeCohort, (mode) => {
  const list = getSitesByCohort(mode)
  if (!list.some((m) => m.id === selectedMineId.value)) {
    selectedMineId.value = list[0]?.id || 'wangzhuang'
  }
  renderMap()
})

onMounted(() => {
  if (!mapRef.value) return
  echarts.registerMap('changzhi', changzhiGeoJson as any)
  echarts.registerMap('taiyuan', taiyuanGeoJson as any)
  echarts.registerMap('shanxi', shanxiGeoJson as any)
  mapChart = echarts.init(mapRef.value)
  renderMap()
  mapChart.on('click', (p: any) => p.data?.mineId && selectMine(p.data.mineId))
  mapRo = new ResizeObserver(() => mapChart?.resize())
  mapRo.observe(mapRef.value)
  window.addEventListener('resize', onResize)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  mapRo?.disconnect()
  mapChart?.dispose()
  drawerChart?.dispose()
})
</script>

<template>
  <div class="dash">
    <!-- Header -->
    <section class="head">
      <div>
        <div class="eyebrow"><span class="live"></span>实时 · {{ cohortMeta.region }} · {{ cohortMeta.badge }}</div>
        <h1>{{ activeCohort === 'both' ? '人群健康队列数据地图' : activeCohort === 'laojunying' ? '老军营社区队列数据地图' : '潞安煤矿队列数据地图' }}</h1>
        <p>{{ cohortMeta.desc }}</p>
      </div>
      <div class="head-actions">
        <div class="seg">
          <button v-for="o in yearOptions" :key="o.value" :class="{ on: selectedYear === o.value }" @click="selectedYear = o.value">
            {{ o.label }}
          </button>
        </div>
        <button class="btn-dark" @click="ElMessage.success('已生成统计简报导出任务')">
          <Download :size="15" /> 导出简报
        </button>
      </div>
    </section>

    <!-- Cohort Filter Row -->
    <section class="cohort-bar">
      <div class="cb-left">
        <span class="cb-label">队列切换</span>
        <CohortSwitcher />
      </div>
      <span class="muted">{{ cohortMeta.region }} · 共 {{ mines.length }} 个站点</span>
    </section>

    <!-- KPI -->
    <section class="kpis">
      <div v-for="(c, i) in kpiCards" :key="c.key" class="surface-card surface-card--interactive kpi" :class="{ hero: i === 0 }" @click="router.push(c.to)">
        <div class="kpi-top">
          <span class="kpi-label">{{ c.label }}</span>
          <ArrowUpRight :size="16" class="kpi-arrow" />
        </div>
        <div class="kpi-bottom">
          <div>
            <div class="kpi-value tabular-nums">{{ c.value.toLocaleString() }}<small>{{ c.unit }}</small></div>
            <span class="kpi-delta">{{ c.delta }}</span>
          </div>
          <svg class="spark" viewBox="0 0 96 32" preserveAspectRatio="none">
            <path :d="sparkPath(c.spark)" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </div>
      </div>
    </section>

    <!-- Bento -->
    <section class="bento">
      <!-- Map -->
      <div class="surface-card map-card">
        <div class="card-head abs">
          <div>
            <h3>{{ activeCohort === 'both' ? '队列空间分布' : activeCohort === 'laojunying' ? '太原市 · 老军营社区定位' : '长治市 · 潞安煤矿分布' }}</h3>
            <span class="muted">点击地图点位或右侧列表查看纵向随访详情</span>
          </div>
        </div>
        <div ref="mapRef" class="map"></div>

        <!-- Inspector -->
        <div class="inspector">
          <div class="ins-head">
            <div class="ins-title-wrap">
              <div class="ins-name">{{ sel.name }}</div>
              <div class="muted ins-sub" :title="`${sel.district} · ${sel.summary}`">{{ sel.district }} · {{ sel.summary }}</div>
            </div>
            <button class="ins-link" @click="openDrawer">详情 <ArrowRight :size="14" /></button>
          </div>
          <div class="ins-orgs">
            <span :title="sel.hospital"><Building2 :size="13" /><i>{{ sel.hospital }}</i></span>
            <span :title="sel.custodian"><Archive :size="13" /><i>{{ sel.custodian }}</i></span>
          </div>
          <div class="ins-grid">
            <div><label>{{ sel.cohort === 'laojunying' ? '社区队列人数' : '煤矿工人' }}</label><b class="tabular-nums">{{ sel.workers.toLocaleString() }}<small> 人</small></b></div>
            <div><label>生物样本</label><b class="tabular-nums">{{ sel.bio.toLocaleString() }}</b></div>
            <div><label>体检报告</label><b class="tabular-nums">{{ sel.exam.toLocaleString() }}</b></div>
            <div><label>流调问卷</label><b class="tabular-nums">{{ sel.quest.toLocaleString() }}</b></div>
          </div>
          <div v-if="selectedYear === 'ALL'" class="ins-years">
            <span>环境监测 {{ sel.env }}份：</span>
            <span v-for="y in sel.envYears" :key="y">'{{ y }}</span>
          </div>
        </div>
      </div>

      <!-- Ranking -->
      <div class="surface-card rank-card">
        <div class="card-head">
          <h3>{{ activeCohort === 'laojunying' ? '队列站点概览' : '队列站点排行' }}</h3>
          <div class="seg seg-sm">
            <button :class="{ on: rankMode === 'workers' }" @click="rankMode = 'workers'">人数</button>
            <button :class="{ on: rankMode === 'bio' }" @click="rankMode = 'bio'">样本</button>
            <button :class="{ on: rankMode === 'exam' }" @click="rankMode = 'exam'">体检</button>
          </div>
        </div>
        <div class="rank-list">
          <div
            v-for="(m, i) in ranked"
            :key="m.id"
            class="rank-row"
            :class="{ on: m.id === selectedMineId }"
            @click="selectMine(m.id)"
          >
            <span class="idx tabular-nums">{{ String(i + 1).padStart(2, '0') }}</span>
            <div class="rank-mid">
              <div class="rank-line">
                <span class="name">{{ m.name }}</span>
                <span class="num tabular-nums">{{ getRankVal(m).toLocaleString() }}</span>
              </div>
              <div class="bar"><i :style="{ width: (getRankVal(m) / rankMax) * 100 + '%' }"></i></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Env -->
      <div class="surface-card env-card">
        <div class="card-head">
          <h3>环境检测合格率</h3>
          <span class="muted">粉尘 · 噪声</span>
        </div>
        <div class="env-grid">
          <div
            v-for="m in envRanked"
            :key="m.id"
            class="env-cell"
            :class="{ on: m.id === selectedMineId, warn: m.envPassRate < 95 }"
            @click="selectMine(m.id)"
          >
            <span class="env-name">{{ m.shortName }}</span>
            <b class="tabular-nums">{{ m.envPassRate }}<small>%</small></b>
            <span class="env-dust">{{ m.dustLevelAvg }} mg/m³</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Cohort Overview Panel (Visible in All-Cohorts Mode) -->
    <section v-if="activeCohort === 'both'" class="surface-card dual-panel">
      <div class="dual-head">
        <h3>已接入队列概览</h3>
        <span class="muted">点击卡片可切换至单个队列视图</span>
      </div>
      <div class="dual-grid">
        <div
          v-for="c in COHORT_SUMMARY_LIST"
          :key="c.key"
          class="dual-col"
          @click="activeCohort = c.key"
        >
          <div class="dual-col-top">
            <span class="dual-badge" :class="`dual-badge--${c.tagClass}`">{{ c.type }}</span>
            <span class="muted">{{ c.region }}</span>
          </div>
          <h4>{{ c.name }}</h4>
          <div class="dual-meta">
            <span>在册 <b>{{ c.enrolled.toLocaleString() }}</b> 人</span>
            <span><b>{{ c.followUpWaves }}</b></span>
            <span>保持率 <b>{{ c.retentionRate }}</b></span>
          </div>
          <div class="dual-kpis">
            <div v-for="k in c.keyIndicators" :key="k.label" class="dk-item">
              <span>{{ k.label }}</span>
              <b class="tabular-nums">{{ k.val }}</b>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Research Achievements Summary Strip -->
    <section class="surface-card ach-strip">
      <div class="ach-left">
        <div class="ach-title">队列科研成果概览</div>
        <span class="muted">基于潞安煤矿 2020–2024 职业健康队列与生物样本库产出</span>
      </div>
      <div class="ach-metrics">
        <div class="ach-item" @click="router.push('/achievements')">
          <span>国家级基金</span>
          <b class="tabular-nums">6<small>项</small></b>
        </div>
        <div class="ach-item" @click="router.push('/achievements')">
          <span>省部级基金</span>
          <b class="tabular-nums">14<small>项</small></b>
        </div>
        <div class="ach-item" @click="router.push('/achievements')">
          <span>科研论文发表</span>
          <b class="tabular-nums">42<small>篇</small></b>
        </div>
        <div class="ach-item" @click="router.push('/achievements')">
          <span>发明专利与软著</span>
          <b class="tabular-nums">11<small>项</small></b>
        </div>
      </div>
      <div class="ach-actions">
        <button class="ins-link" @click="router.push('/exam-summary')">5年体检汇总 <ArrowRight :size="14" /></button>
        <button class="btn-dark btn-sm" @click="router.push('/achievements')">成果详情 <ArrowRight :size="14" /></button>
      </div>
    </section>

    <el-drawer v-model="drawerVisible" :title="sel.name" size="480px">
      <div class="drawer">
        <div class="d-grid">
          <div><label>在册矿工</label><b class="tabular-nums">{{ sel.activeWorkers.toLocaleString() }}</b></div>
          <div><label>高危预警</label><b class="tabular-nums danger">{{ sel.highRiskCount }}</b></div>
          <div><label>呼尘均值</label><b class="tabular-nums">{{ sel.dustLevelAvg }}<small> mg/m³</small></b></div>
          <div><label>建库年份</label><b class="tabular-nums">{{ sel.establishedYear }}</b></div>
        </div>
        <h4>近五年数据增长</h4>
        <div ref="drawerChartRef" class="d-chart"></div>
        <div class="d-actions">
          <el-button type="primary" @click="router.push('/baseline')">查看基线与样本</el-button>
          <el-button @click="router.push('/risk')">风险分层</el-button>
        </div>
      </div>
    </el-drawer>
  </div>
</template>

<style scoped>
.dash { display: flex; flex-direction: column; gap: 18px; }
.muted { font-size: 12px; color: var(--ink-3); }

/* Header */
.head { display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; flex-wrap: wrap; padding: 8px 0 4px; }
.eyebrow { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--ink-3); margin-bottom: 10px; }
.live { width: 7px; height: 7px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 0 4px var(--accent-soft); }
h1 { font-size: 28px; font-weight: 650; letter-spacing: -0.03em; line-height: 1.15; }
.head p { margin-top: 6px; color: var(--ink-3); font-size: 13.5px; }
.head-actions { display: flex; gap: 10px; align-items: center; flex-shrink: 0; }

.seg { display: flex; padding: 3px; border-radius: 12px; background: var(--surface-2); border: 1px solid var(--line); }
.seg button {
  border: none; background: none; cursor: pointer; padding: 6px 12px; border-radius: 9px;
  font-size: 12.5px; font-weight: 600; color: var(--ink-3); white-space: nowrap;
  transition: background-color .15s, color .15s, box-shadow .15s;
}
.seg button:hover { color: var(--ink); }
.seg button.on { background: var(--surface); color: var(--ink); box-shadow: 0 1px 3px rgba(0,0,0,.08), 0 0 0 1px var(--line); }
.seg-sm button { padding: 4px 10px; font-size: 12px; }

.btn-dark {
  height: 38px; padding: 0 16px; border-radius: 12px; border: none; background: var(--btn-bg); color: var(--btn-ink);
  font-size: 13px; font-weight: 500; display: flex; align-items: center; gap: 7px; cursor: pointer;
}
.btn-dark:hover { filter: brightness(1.12); }

/* Cohort Filter Bar */
.cohort-bar {
  display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
  padding: 8px 14px; border-radius: 14px; background: var(--surface); border: 1px solid var(--line);
}
.cb-left { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.cb-label { font-size: 12.5px; font-weight: 600; color: var(--ink-2); }

/* KPI */
.kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
.kpi { padding: 18px 20px; display: flex; flex-direction: column; gap: 22px; min-width: 0; }
.kpi-top { display: flex; justify-content: space-between; align-items: center; }
.kpi-label { font-size: 13px; color: var(--ink-3); font-weight: 500; }
.kpi-arrow { color: var(--ink-4); transition: all .2s; }
.kpi:hover .kpi-arrow { color: var(--ink); transform: translate(2px, -2px); }
.kpi-bottom { display: flex; justify-content: space-between; align-items: flex-end; }
.kpi-value { font-size: 32px; font-weight: 650; line-height: 1; }
.kpi-value small { font-size: 13px; font-weight: 500; color: var(--ink-3); margin-left: 4px; letter-spacing: 0; }
.kpi-delta { display: inline-block; margin-top: 8px; font-size: 12px; font-weight: 500; color: var(--accent-ink); }
.spark { width: 96px; height: 32px; }
.spark path { stroke: var(--ink-4); }
.kpi.hero { background: var(--hero-bg); border-color: transparent; color: var(--hero-ink); }
.kpi.hero .kpi-label, .kpi.hero .kpi-value small { color: var(--hero-sub); }
.kpi.hero .kpi-delta { color: var(--hero-accent); }
.kpi.hero .spark path { stroke: var(--hero-accent); }
.kpi.hero .kpi-arrow { color: rgba(255,255,255,.5); }
.kpi.hero:hover .kpi-arrow { color: #fff; }

/* Bento */
.bento {
  display: grid;
  grid-template-columns: 1fr 340px;
  grid-template-rows: 340px 250px;
  gap: 14px;
}
.map-card { grid-row: 1 / 3; position: relative; overflow: hidden; min-width: 0; }
.rank-card { display: flex; flex-direction: column; padding: 18px 18px 10px; min-width: 0; }
.env-card { padding: 18px; display: flex; flex-direction: column; min-width: 0; }

.card-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.card-head h3 { font-size: 15px; font-weight: 600; letter-spacing: -0.01em; }
.card-head.abs { position: absolute; top: 20px; left: 22px; z-index: 2; flex-direction: column; align-items: flex-start; }
.card-head.abs h3 { margin-bottom: 2px; }

.map { position: absolute; inset: 0; }

.inspector {
  position: absolute; right: 18px; bottom: 18px; width: 290px; z-index: 3;
  background: var(--glass); backdrop-filter: blur(20px) saturate(1.6);
  border: 1px solid var(--line); border-radius: 16px; padding: 16px;
  box-shadow: 0 16px 40px -16px rgba(0,0,0,.18);
}
.ins-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; }
.ins-title-wrap { min-width: 0; flex: 1; }
.ins-name { font-size: 17px; font-weight: 650; letter-spacing: -0.02em; margin-bottom: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ins-sub { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ins-link {
  border: 1px solid var(--line); background: var(--surface); border-radius: 9px; padding: 4px 9px; flex-shrink: 0;
  font-size: 12px; font-weight: 500; color: var(--ink-2); display: flex; align-items: center; gap: 3px; cursor: pointer;
}
.ins-link:hover { border-color: var(--ink-3); color: var(--ink); }
.ins-orgs { display: flex; flex-direction: column; gap: 5px; margin: 12px 0; font-size: 12px; color: var(--ink-2); }
.ins-orgs span { display: flex; align-items: center; gap: 7px; min-width: 0; }
.ins-orgs span i { font-style: normal; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.ins-orgs svg { color: var(--ink-4); flex-shrink: 0; }
.ins-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1px; background: var(--line); border-radius: 12px; overflow: hidden; border: 1px solid var(--line); }
.ins-grid div { background: var(--surface); padding: 10px 12px; }
.ins-grid label { display: block; font-size: 11px; color: var(--ink-3); margin-bottom: 3px; }
.ins-grid b { font-size: 18px; font-weight: 650; }
.ins-grid small { font-size: 11px; color: var(--ink-3); font-weight: 500; }
.ins-years { display: flex; gap: 4px; flex-wrap: wrap; margin-top: 10px; }
.ins-years span { font-size: 11px; padding: 2px 7px; border-radius: 999px; background: var(--accent-soft); color: var(--accent-ink); font-weight: 500; }

/* Ranking */
.rank-list { flex: 1; overflow-y: auto; margin: 0 -6px; padding: 0 6px; }
.rank-row { display: flex; gap: 12px; align-items: center; padding: 8px 8px; border-radius: 10px; cursor: pointer; transition: background .15s; }
.rank-row:hover { background: var(--surface-2); }
.rank-row.on { background: var(--surface-2); box-shadow: inset 2px 0 0 var(--accent); }
.idx { font-size: 11px; color: var(--ink-4); width: 18px; font-weight: 500; }
.rank-mid { flex: 1; min-width: 0; }
.rank-line { display: flex; justify-content: space-between; gap: 8px; margin-bottom: 6px; }
.name { font-size: 13px; font-weight: 600; color: var(--ink-2); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.rank-row.on .name { color: var(--ink); }
.num { font-size: 13px; font-weight: 600; }
.bar { height: 4px; border-radius: 999px; background: var(--track); overflow: hidden; }
.bar i { display: block; height: 100%; border-radius: 999px; background: var(--ink-4); transition: width .4s ease; }
.rank-row.on .bar i { background: var(--accent); }
.rank-row:first-child .bar i { background: var(--btn-bg); }

/* Env */
.env-grid { flex: 1; display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; overflow-y: auto; }
.env-cell {
  border-radius: 11px; background: var(--surface-2); padding: 8px 10px; cursor: pointer;
  display: flex; flex-direction: column; gap: 1px; border: 1px solid transparent; transition: all .15s;
}
.env-cell:hover { border-color: var(--line-strong); }
.env-cell.on { background: var(--surface); border-color: var(--accent); }
.env-name { font-size: 11.5px; color: var(--ink-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.env-cell b { font-size: 17px; font-weight: 650; color: var(--accent-ink); }
.env-cell b small { font-size: 11px; }
.env-cell.warn b { color: var(--warn); }
.env-dust { font-size: 10.5px; color: var(--ink-4); }

/* Cohort Overview Cards */
.dual-panel { padding: 16px 20px; display: flex; flex-direction: column; gap: 12px; }
.dual-head { display: flex; justify-content: space-between; align-items: center; gap: 10px; }
.dual-head h3 { font-size: 15px; font-weight: 650; }
.dual-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 14px; }
.dual-col {
  padding: 16px 18px; border-radius: 14px; background: var(--surface-2);
  border: 1px solid var(--line); cursor: pointer; transition: all .18s ease;
  display: flex; flex-direction: column; gap: 10px;
}
.dual-col:hover { border-color: var(--accent); transform: translateY(-1px); }
.dual-col-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; }
.dual-badge { font-size: 11px; font-weight: 600; padding: 3px 9px; border-radius: 999px; }
.dual-badge--blue { background: rgba(37, 99, 235, 0.14); color: #2563eb; }
.dual-badge--teal { background: rgba(13, 148, 136, 0.14); color: #0d9488; }
.dual-col h4 { font-size: 17px; font-weight: 700; }
.dual-meta { display: flex; gap: 14px; flex-wrap: wrap; font-size: 12px; color: var(--ink-2); }
.dual-kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.dk-item {
  background: var(--surface); border: 1px solid var(--line); border-radius: 10px;
  padding: 8px 10px; display: flex; flex-direction: column; gap: 2px;
}
.dk-item span { font-size: 11px; color: var(--ink-3); }
.dk-item b { font-size: 16px; font-weight: 700; }
.dk-item small { font-size: 10.5px; color: var(--accent-ink); }

@media (max-width: 1024px) {
  .dual-grid { grid-template-columns: 1fr; }
  .dual-kpis { grid-template-columns: repeat(2, 1fr); }
}

/* Research Achievements Strip */
.ach-strip {
  padding: 14px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}
.ach-title { font-size: 14.5px; font-weight: 650; margin-bottom: 2px; }
.ach-metrics { display: flex; align-items: center; gap: 24px; flex-wrap: wrap; }
.ach-item {
  display: flex; flex-direction: column; gap: 2px; cursor: pointer;
  padding: 4px 10px; border-radius: 10px; transition: background .15s;
}
.ach-item:hover { background: var(--surface-2); }
.ach-item span { font-size: 11.5px; color: var(--ink-3); }
.ach-item b { font-size: 22px; font-weight: 700; color: var(--ink); line-height: 1.1; }
.ach-item small { font-size: 12px; font-weight: 500; color: var(--ink-3); margin-left: 3px; }
.ach-actions { display: flex; align-items: center; gap: 8px; }
.btn-sm { height: 34px; padding: 0 13px; font-size: 12.5px; border-radius: 10px; }

/* Drawer */
.drawer { display: flex; flex-direction: column; gap: 18px; }
.d-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
.d-grid div { background: var(--surface-2); border-radius: 12px; padding: 12px 14px; }
.d-grid label { display: block; font-size: 12px; color: var(--ink-3); margin-bottom: 4px; }
.d-grid b { font-size: 20px; font-weight: 650; }
.d-grid small { font-size: 12px; color: var(--ink-3); font-weight: 500; }
.danger { color: var(--danger); }
.drawer h4 { font-size: 14px; font-weight: 600; }
.d-chart { height: 240px; }
.d-actions { display: flex; gap: 10px; }

@media (max-width: 1280px) {
  .bento { grid-template-columns: 1fr 300px; }
  .inspector { width: 260px; }
}

@media (max-width: 768px) {
  .dash { gap: 12px; }
  .head { flex-direction: column; align-items: flex-start; gap: 12px; padding: 2px 0; }
  h1 { font-size: 22px; }
  .head p { font-size: 12.5px; margin-top: 4px; }
  .head-actions { width: 100%; justify-content: space-between; flex-wrap: wrap; gap: 8px; }
  .seg { overflow-x: auto; max-width: 100%; }
  .seg button { padding: 5px 10px; font-size: 12px; white-space: nowrap; }
  .btn-dark { height: 34px; padding: 0 12px; font-size: 12px; }

  .kpis { grid-template-columns: repeat(2, 1fr); gap: 10px; }
  .kpi { padding: 14px; gap: 12px; }
  .kpi-value { font-size: 22px; }
  .kpi-value small { font-size: 11.5px; }
  .spark { display: none; }

  .bento {
    grid-template-columns: 1fr;
    grid-template-rows: auto;
    gap: 12px;
  }
  .map-card {
    grid-row: auto;
    padding: 14px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .card-head.abs {
    position: static;
    margin-bottom: 0;
  }
  .map {
    position: relative;
    inset: auto;
    width: 100%;
    height: 290px;
  }
  .inspector {
    position: static;
    width: 100%;
    box-shadow: none;
    padding: 14px;
  }
  .rank-card, .env-card {
    padding: 14px;
    max-height: 360px;
  }
  .env-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
