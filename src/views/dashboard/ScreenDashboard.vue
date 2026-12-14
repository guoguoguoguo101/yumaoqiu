<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import * as echarts from 'echarts'
import changzhiGeoJson from '@/assets/changzhi.json'
import taiyuanGeoJson from '@/assets/taiyuan.json'
import shanxiGeoJson from '@/assets/shanxi.json'
import { getSitesByCohort } from '@/mock/data'
import { activeCohort, COHORT_OPTIONS } from '@/cohort'
import { Maximize2, Minimize2, Radio } from 'lucide-vue-next'

const CYAN = '#22d3ee'
const VIOLET = '#a78bfa'
const TEAL = '#14b8a6'

const rootRef = ref<HTMLDivElement | null>(null)
const isFull = ref(false)
const now = ref(new Date())
const selIdx = ref(0)
const paused = ref(false)

const activeSites = computed(() => getSitesByCohort(activeCohort.value))
const sel = computed(() => activeSites.value[selIdx.value] || activeSites.value[0])

const totals = computed(() => ({
  bio: activeSites.value.reduce((s, m) => s + m.bioSamples, 0),
  exam: activeSites.value.reduce((s, m) => s + m.examReports, 0),
  quest: activeSites.value.reduce((s, m) => s + m.questionnaires, 0),
  env: activeSites.value.reduce((s, m) => s + m.envBatches, 0),
  workers: activeSites.value.reduce((s, m) => s + m.activeWorkers, 0),
  high: activeSites.value.reduce((s, m) => s + m.highRiskCount, 0)
}))
const kpiDefs = [
  { key: 'bio', label: '生物样本库', unit: '份', color: CYAN },
  { key: 'exam', label: '体检报告', unit: '份', color: CYAN },
  { key: 'quest', label: '问卷调查', unit: '份', color: CYAN },
  { key: 'env', label: '环境监测', unit: '批', color: '#34d399' },
  { key: 'workers', label: '在册队列矿工', unit: '人', color: VIOLET },
  { key: 'high', label: '高危预警', unit: '人', color: '#fb7185' }
] as const
const kpiShown = ref<Record<string, number>>(Object.fromEntries(kpiDefs.map((k) => [k.key, 0])))

const clock = computed(() => {
  const d = now.value
  const p = (n: number) => String(n).padStart(2, '0')
  return {
    time: `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`,
    date: `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())} 星期${'日一二三四五六'[d.getDay()]}`
  }
})

// Live event ticker
const templates = [
  (m: string) => ({ tag: '入库', cls: 'c', text: `${m} · 样本入库 全血/血浆 ×${2 + Math.floor(Math.random() * 6)} 管` }),
  (m: string) => ({ tag: '体检', cls: 'c', text: `${m} · 职业健康体检报告上传 ${20 + Math.floor(Math.random() * 120)} 份` }),
  (m: string) => ({ tag: '预警', cls: 'r', text: `${m} · 受试者 FEV1/FVC ${(64 + Math.random() * 5).toFixed(1)}% 触发高危预警` }),
  (m: string) => ({ tag: '随访', cls: 'v', text: `${m} · 季度随访完成 ${5 + Math.floor(Math.random() * 30)} 人` }),
  (m: string) => ({ tag: '环境', cls: 'g', text: `${m} · 呼尘浓度 ${(1.3 + Math.random() * 0.9).toFixed(2)} mg/m³ 监测完成` })
]
function makeEvent() {
  const list = activeSites.value
  const m = list[Math.floor(Math.random() * list.length)].name
  const e = templates[Math.floor(Math.random() * templates.length)](m)
  const d = new Date()
  return { ...e, id: Math.random(), time: `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}` }
}
const events = ref(Array.from({ length: 6 }, makeEvent))

// Charts
const refs = {
  bar: ref<HTMLDivElement | null>(null),
  donut: ref<HTMLDivElement | null>(null),
  rose: ref<HTMLDivElement | null>(null),
  map: ref<HTMLDivElement | null>(null),
  trend: ref<HTMLDivElement | null>(null),
  gauge: ref<HTMLDivElement | null>(null)
}
const barRef = refs.bar, donutRef = refs.donut, roseRef = refs.rose, mapRef = refs.map, trendRef = refs.trend, gaugeRef = refs.gauge
const charts: echarts.ECharts[] = []
let mapChart: echarts.ECharts | null = null

const axisCommon = {
  axisLine: { lineStyle: { color: 'rgba(148,163,184,.2)' } },
  axisTick: { show: false },
  axisLabel: { color: '#7d8da3', fontSize: 11 },
  splitLine: { lineStyle: { color: 'rgba(148,163,184,.07)' } }
}
const tip = {
  backgroundColor: 'rgba(3,10,20,.92)', borderColor: 'rgba(34,211,238,.4)', borderWidth: 1,
  textStyle: { color: '#e2e8f0', fontSize: 12 }, extraCssText: 'border-radius:8px;box-shadow:0 0 20px rgba(34,211,238,.2);'
}

function init(el: HTMLDivElement | null) {
  if (!el) return null
  const c = echarts.init(el)
  charts.push(c)
  return c
}

function renderMap() {
  if (!mapChart) return
  const isMobile = window.innerWidth <= 768
  const mode = activeCohort.value
  const mapName = mode === 'luan' ? 'changzhi' : mode === 'laojunying' ? 'taiyuan' : 'shanxi'
  const mapCenter =
    mode === 'luan' ? [112.95, 36.42] : mode === 'laojunying' ? [112.48, 37.84] : [112.55, 37.35]
  const mapZoom = mode === 'luan' ? 1.18 : mode === 'laojunying' ? 1.45 : 1.1
  const hubCoord: [number, number] = mode === 'laojunying' ? [112.56, 37.86] : [113.114, 36.188]
  const hubTip = mode === 'laojunying' ? '山西医科大学第一医院生物样本中心 · -80℃' : '长治潞安生物样本中心库 · -80℃ 集中冻存'
  const s = sel.value
  const sites = activeSites.value

  mapChart.setOption(
    {
      tooltip: { ...tip, trigger: 'item', formatter: (p: any) => p.data?.tip || p.name },
      geo: [
        {
          map: mapName, zoom: mapZoom, center: mapCenter, roam: false, z: 1, silent: true,
          layoutCenter: ['50%', '52.5%'], layoutSize: '100%',
          itemStyle: { areaColor: '#0a2a44', borderColor: '#0b3b5e', borderWidth: 1, shadowColor: 'rgba(34,211,238,.35)', shadowBlur: 30 }
        },
        {
          map: mapName, zoom: mapZoom, center: mapCenter, roam: false, z: 2,
          layoutCenter: ['50%', '50%'], layoutSize: '100%',
          label: { show: true, color: 'rgba(148,197,230,.55)', fontSize: 11 },
          itemStyle: {
            areaColor: { type: 'radial', x: 0.5, y: 0.5, r: 0.9, colorStops: [{ offset: 0, color: '#0c2440' }, { offset: 1, color: '#071528' }] },
            borderColor: 'rgba(34,211,238,.55)', borderWidth: 1.2
          },
          emphasis: { label: { color: '#e0f7ff' }, itemStyle: { areaColor: '#0f3358' } }
        }
      ],
      series: [
        {
          type: 'lines', coordinateSystem: 'geo', geoIndex: 1, zlevel: 2,
          effect: { show: true, period: 4, trailLength: 0.35, symbol: 'circle', symbolSize: 4, color: '#a5f3fc' },
          lineStyle: { color: 'rgba(34,211,238,.35)', width: 1.2, curveness: 0.25 },
          data: sites.map((m) => ({ coords: [m.coords, hubCoord] }))
        },
        {
          type: 'effectScatter', coordinateSystem: 'geo', geoIndex: 1, zlevel: 3,
          rippleEffect: { brushType: 'stroke', scale: 3, period: 4 },
          symbolSize: (v: number[]) => 7 + Math.sqrt(v[2]) / 8,
          itemStyle: { color: CYAN, shadowBlur: 12, shadowColor: CYAN },
          label: {
            show: !isMobile,
            formatter: (p: any) => `${p.data.short} · ${p.data.workers.toLocaleString()}人`,
            position: 'right',
            color: '#bfeaff',
            fontSize: 11,
            backgroundColor: 'rgba(3,12,24,0.72)',
            padding: [2, 6],
            borderRadius: 4
          },
          data: sites.filter((m) => m.id !== s.id).map((m) => ({
            name: m.name, short: m.shortName, workers: m.activeWorkers, value: [...m.coords, m.activeWorkers],
            itemStyle: { color: m.cohort === 'laojunying' ? TEAL : CYAN },
            tip: `<b style="color:${CYAN}">${m.name}</b> (${m.district})<br/><span style="color:#34d399">${m.cohortLabel} · ${m.summary}</span><br/>队列人数：<b style="color:#fde047">${m.activeWorkers.toLocaleString()} 人</b><br/>样本 ${m.bioSamples.toLocaleString()} · 体检 ${m.examReports.toLocaleString()}`
          }))
        },
        {
          type: 'effectScatter', coordinateSystem: 'geo', geoIndex: 1, zlevel: 4,
          rippleEffect: { brushType: 'fill', scale: 5, period: 2.5 },
          symbolSize: 14,
          itemStyle: { color: '#fde047', shadowBlur: 20, shadowColor: '#fde047' },
          label: {
            show: true, formatter: `${s.name} · ${s.activeWorkers.toLocaleString()}人`, position: 'top', distance: 12, color: '#03121a', fontWeight: 700, fontSize: 12,
            backgroundColor: '#fde047', padding: [4, 8], borderRadius: 4
          },
          data: [{ name: s.name, value: [...s.coords, s.activeWorkers], tip: `${s.name} · ${s.cohortLabel} · ${s.activeWorkers.toLocaleString()} 人` }]
        },
        {
          type: 'scatter', coordinateSystem: 'geo', geoIndex: 1, zlevel: 4, symbol: 'diamond', symbolSize: 16,
          itemStyle: { color: VIOLET, shadowBlur: 16, shadowColor: VIOLET },
          label: { show: true, formatter: '生物样本中心库', position: 'bottom', color: '#ddd6fe', fontSize: 11, distance: 6 },
          data: [{ name: 'hub', value: hubCoord, tip: hubTip }]
        }
      ]
    },
    true
  )
}

let barChart: echarts.ECharts | null = null
let donutChart: echarts.ECharts | null = null

function renderDynamicPanels() {
  const sorted = [...activeSites.value].sort((a, b) => a.bioSamples - b.bioSamples)
  barChart?.setOption({
    tooltip: { ...tip, trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { top: 6, left: 4, right: 46, bottom: 4, containLabel: true },
    xAxis: { type: 'value', ...axisCommon, axisLabel: { show: false } },
    yAxis: { type: 'category', data: sorted.map((m) => m.shortName), ...axisCommon, axisLine: { show: false } },
    series: [{
      type: 'bar', barWidth: 8, data: sorted.map((m) => m.bioSamples),
      showBackground: true, backgroundStyle: { color: 'rgba(148,163,184,.06)', borderRadius: 4 },
      itemStyle: { borderRadius: 4, color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [{ offset: 0, color: 'rgba(34,211,238,.15)' }, { offset: 1, color: CYAN }]) },
      label: { show: true, position: 'right', color: '#cdefff', fontSize: 11, fontFamily: 'Bahnschrift, DIN Alternate, sans-serif' }
    }]
  }, true)

  const t = totals.value
  const high = t.high
  const mid = Math.round(t.workers * 0.12)
  const low = Math.max(t.workers - high - mid, 0)
  donutChart?.setOption({
    tooltip: { ...tip, trigger: 'item' },
    legend: { orient: 'vertical', right: 6, top: 'middle', itemWidth: 8, itemHeight: 8, textStyle: { color: '#9fb0c6', fontSize: 11 }, formatter: (n: string) => n },
    title: { text: t.workers.toLocaleString(), subtext: '队列总人数', left: '33%', top: '37%', textAlign: 'center',
      textStyle: { color: '#e6f1ff', fontSize: 20, fontFamily: 'Bahnschrift, DIN Alternate, sans-serif' }, subtextStyle: { color: '#7d8da3', fontSize: 11 } },
    series: [{
      type: 'pie', radius: ['58%', '76%'], center: ['34%', '50%'], padAngle: 3, itemStyle: { borderRadius: 4 },
      label: { show: false },
      data: [
        { name: '低风险', value: low, itemStyle: { color: '#34d399' } },
        { name: '中风险', value: mid, itemStyle: { color: '#fbbf24' } },
        { name: '高风险', value: high, itemStyle: { color: '#fb7185' } }
      ]
    }]
  }, true)
}

function renderStatic() {
  barChart = init(barRef.value)
  donutChart = init(donutRef.value)
  renderDynamicPanels()

  init(roseRef.value)?.setOption({
    tooltip: { ...tip, trigger: 'item' },
    series: [{
      type: 'pie', roseType: 'radius', radius: ['18%', '78%'], center: ['50%', '52%'], itemStyle: { borderRadius: 4, borderColor: '#050b16', borderWidth: 2 },
      label: { color: '#9fb0c6', fontSize: 11 }, labelLine: { lineStyle: { color: 'rgba(148,163,184,.3)' } },
      color: [CYAN, '#38bdf8', VIOLET, '#818cf8', '#34d399', '#f472b6'],
      data: [
        { name: '全血', value: 6820 }, { name: '血清', value: 4310 }, { name: '血浆', value: 3960 },
        { name: 'DNA', value: 2680 }, { name: '尿液', value: 1520 }, { name: '诱导痰', value: 937 }
      ]
    }]
  })

  init(trendRef.value)?.setOption({
    tooltip: { ...tip, trigger: 'axis' },
    legend: { top: 0, right: 0, itemWidth: 10, itemHeight: 4, textStyle: { color: '#9fb0c6', fontSize: 11 } },
    grid: { top: 26, left: 4, right: 8, bottom: 2, containLabel: true },
    xAxis: { type: 'category', boundaryGap: false, data: ['2020', '2021', '2022', '2023', '2024'], ...axisCommon },
    yAxis: { type: 'value', ...axisCommon },
    series: [
      { name: '体检人次', type: 'line', smooth: true, symbol: 'circle', symbolSize: 5, data: [32771, 44814, 42433, 38470, 43321],
        lineStyle: { color: CYAN, width: 2, shadowColor: CYAN, shadowBlur: 10 }, itemStyle: { color: CYAN },
        areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(34,211,238,.35)' }, { offset: 1, color: 'rgba(34,211,238,0)' }]) } },
      { name: '生物样本', type: 'line', smooth: true, symbol: 'circle', symbolSize: 5, data: [3820, 4680, 4890, 4710, 5220],
        lineStyle: { color: VIOLET, width: 2, shadowColor: VIOLET, shadowBlur: 10 }, itemStyle: { color: VIOLET },
        areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(167,139,250,.3)' }, { offset: 1, color: 'rgba(167,139,250,0)' }]) } }
    ]
  })

  init(gaugeRef.value)?.setOption({
    series: [
      {
        type: 'gauge', startAngle: 220, endAngle: -40, radius: '92%', center: ['50%', '56%'], min: 0, max: 100,
        progress: { show: true, width: 10, roundCap: true, itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [{ offset: 0, color: VIOLET }, { offset: 1, color: CYAN }]), shadowColor: CYAN, shadowBlur: 12 } },
        axisLine: { roundCap: true, lineStyle: { width: 10, color: [[1, 'rgba(148,163,184,.1)']] } },
        axisTick: { distance: -22, length: 4, lineStyle: { color: 'rgba(148,163,184,.35)' } },
        splitLine: { show: false }, axisLabel: { show: false }, pointer: { show: false },
        detail: { valueAnimation: true, offsetCenter: [0, '-2%'], formatter: '{value}%', color: '#e6f1ff', fontSize: 24, fontFamily: 'Bahnschrift, DIN Alternate, sans-serif' },
        title: { offsetCenter: [0, '30%'], color: '#7d8da3', fontSize: 11 },
        data: [{ value: 93.6, name: '本季度随访完成率' }]
      }
    ]
  })
}

function countUp() {
  const start = performance.now()
  const target = totals.value
  const step = (t: number) => {
    const k = Math.min(1, (t - start) / 900)
    const e = 1 - Math.pow(1 - k, 3)
    for (const d of kpiDefs) kpiShown.value[d.key] = Math.round((target as any)[d.key] * e)
    if (k < 1) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}

watch(activeCohort, () => {
  selIdx.value = 0
  renderMap()
  renderDynamicPanels()
  countUp()
})

function toggleFull() {
  if (!document.fullscreenElement) rootRef.value?.requestFullscreen()
  else document.exitFullscreen()
}
function onFsChange() {
  isFull.value = !!document.fullscreenElement
  setTimeout(resizeAll, 120)
}
function resizeAll() { charts.forEach((c) => c.resize()) }
function pick(i: number) { selIdx.value = i; renderMap() }

let timers: number[] = []
let ro: ResizeObserver | null = null

onMounted(() => {
  echarts.registerMap('changzhi', changzhiGeoJson as any)
  echarts.registerMap('taiyuan', taiyuanGeoJson as any)
  echarts.registerMap('shanxi', shanxiGeoJson as any)
  renderStatic()
  mapChart = init(mapRef.value)
  renderMap()
  mapChart?.on('click', (p: any) => {
    const i = activeSites.value.findIndex((m) => m.name === p.data?.name)
    if (i > -1) pick(i)
  })
  countUp()
  timers.push(window.setInterval(() => (now.value = new Date()), 1000))
  timers.push(window.setInterval(() => { if (!paused.value && activeSites.value.length > 1) pick((selIdx.value + 1) % activeSites.value.length) }, 5000))
  timers.push(window.setInterval(() => { events.value = [makeEvent(), ...events.value].slice(0, 7) }, 2800))
  document.addEventListener('fullscreenchange', onFsChange)
  ro = new ResizeObserver(resizeAll)
  if (rootRef.value) ro.observe(rootRef.value)
})
onBeforeUnmount(() => {
  timers.forEach(clearInterval)
  document.removeEventListener('fullscreenchange', onFsChange)
  ro?.disconnect()
  charts.forEach((c) => c.dispose())
})
</script>

<template>
  <div ref="rootRef" class="screen" :class="{ full: isFull }">
    <!-- Header -->
    <header class="s-head">
      <div class="h-side left">
        <span class="h-time num">{{ clock.time }}</span>
        <span class="h-date">{{ clock.date }}</span>
      </div>
      <div class="h-title">
        <svg class="wing" viewBox="0 0 200 20" preserveAspectRatio="none"><path d="M0 18 H120 L135 4 H200" /><path d="M150 18 H200" class="thin" /></svg>
        <h1>
          {{ activeCohort === 'both' ? '人群健康队列大数据监测中心' : activeCohort === 'laojunying' ? '老军营社区队列监测中心' : '潞安煤矿健康大数据监测中心' }}
        </h1>
        <svg class="wing flip" viewBox="0 0 200 20" preserveAspectRatio="none"><path d="M0 18 H120 L135 4 H200" /><path d="M150 18 H200" class="thin" /></svg>
      </div>
      <div class="h-side right">
        <span class="sync"><Radio :size="14" /> {{ activeSites.length }} 节点同步正常</span>
        <button class="fs-btn" @click="toggleFull">
          <Minimize2 v-if="isFull" :size="15" /><Maximize2 v-else :size="15" />
          {{ isFull ? '退出全屏' : '全屏投屏' }}
        </button>
      </div>
    </header>

    <!-- KPI -->
    <section class="kpis">
      <div v-for="k in kpiDefs" :key="k.key" class="kpi" :style="{ '--c': k.color }">
        <span class="k-label">{{ k.label }}</span>
        <span class="k-val num">{{ kpiShown[k.key].toLocaleString() }}<small>{{ k.unit }}</small></span>
      </div>
    </section>

    <!-- Body -->
    <section class="body">
      <div class="col">
        <div class="panel"><div class="p-title">各矿区生物样本数</div><div ref="barRef" class="p-chart"></div></div>
        <div class="panel"><div class="p-title">队列风险分层</div><div ref="donutRef" class="p-chart"></div></div>
        <div class="panel"><div class="p-title">样本类型构成</div><div ref="roseRef" class="p-chart"></div></div>
      </div>

      <div class="center">
        <div class="map-wrap" @mouseenter="paused = true" @mouseleave="paused = false">
          <div ref="mapRef" class="map"></div>
          <div class="s-cohort-tabs map-cohort-tabs">
            <button
              v-for="opt in COHORT_OPTIONS"
              :key="opt.value"
              :class="{ on: activeCohort === opt.value }"
              @click="activeCohort = opt.value"
            >
              {{ opt.short }}
            </button>
          </div>
          <div class="focus">
            <div class="f-tag">当前聚焦 · {{ paused ? '已暂停轮播' : '自动轮播' }}</div>
            <div class="f-name" :title="sel.name">{{ sel.name }}</div>
            <div class="f-org" :title="`${sel.district} · ${sel.summary}`">{{ sel.district }} · {{ sel.summary }}</div>
            <div class="f-org f-org--last" :title="`${sel.hospital} / ${sel.custodian}`">{{ sel.hospital }} / {{ sel.custodian }}</div>
            <div class="f-grid">
              <div><label>煤矿工人</label><b class="num" style="color: #fde047">{{ sel.activeWorkers.toLocaleString() }}<small> 人</small></b></div>
              <div><label>生物样本</label><b class="num">{{ sel.bioSamples.toLocaleString() }}</b></div>
              <div><label>体检报告</label><b class="num">{{ sel.examReports.toLocaleString() }}</b></div>
              <div><label>流调问卷</label><b class="num">{{ sel.questionnaires.toLocaleString() }}</b></div>
            </div>
            <div class="f-years"><span v-for="y in sel.envYears" :key="y">20{{ y }}</span></div>
          </div>
          <div class="dots">
            <i v-for="(m, i) in activeSites" :key="m.id" :class="{ on: i === selIdx }" @click="pick(i)"></i>
          </div>
        </div>
        <div class="panel ticker">
          <div class="p-title">实时数据流</div>
          <transition-group name="tick" tag="ul">
            <li v-for="e in events" :key="e.id">
              <span class="t-time num">{{ e.time }}</span>
              <span class="t-tag" :class="e.cls">{{ e.tag }}</span>
              <span class="t-text">{{ e.text }}</span>
            </li>
          </transition-group>
        </div>
      </div>

      <div class="col">
        <div class="panel"><div class="p-title">年度数据增长趋势</div><div ref="trendRef" class="p-chart"></div></div>
        <div class="panel">
          <div class="p-title">矿井环境检测合格率</div>
          <div class="env-list">
            <div v-for="m in [...activeSites].sort((a, b) => b.envPassRate - a.envPassRate)" :key="m.id" class="env-row">
              <span class="e-name">{{ m.shortName }}</span>
              <div class="e-bar"><i :class="{ warn: m.envPassRate < 95 }" :style="{ width: (m.envPassRate - 85) * 6.6 + '%' }"></i></div>
              <span class="e-val num" :class="{ warn: m.envPassRate < 95 }">{{ m.envPassRate }}%</span>
            </div>
          </div>
        </div>
        <div class="panel"><div class="p-title">随访执行</div><div ref="gaugeRef" class="p-chart"></div></div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.screen {
  --cy: #22d3ee;
  --vi: #a78bfa;
  position: relative;
  height: calc(100vh - 96px);
  min-height: 580px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  color: #dbe7f5;
  border-radius: 16px;
  padding: 14px 16px 16px;
  background:
    radial-gradient(800px 400px at 50% 0%, rgba(34, 211, 238, 0.09), transparent 70%),
    linear-gradient(rgba(34, 211, 238, 0.035) 1px, transparent 1px) 0 0 / 32px 32px,
    linear-gradient(90deg, rgba(34, 211, 238, 0.035) 1px, transparent 1px) 0 0 / 32px 32px,
    #030812;
  border: 1px solid rgba(34, 211, 238, 0.12);
  overflow: hidden;
}
.screen.full { height: 100vh; border-radius: 0; padding: 18px 24px 22px; }
.num { font-family: 'Bahnschrift', 'DIN Alternate', 'DIN', 'Roboto Mono', sans-serif; font-variant-numeric: tabular-nums; }

/* Header */
.s-head { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; height: 52px; flex-shrink: 0; }
.h-side { display: flex; align-items: center; gap: 14px; }
.h-side.right { justify-content: flex-end; }
.h-time { font-size: 24px; color: var(--cy); text-shadow: 0 0 12px rgba(34, 211, 238, 0.6); letter-spacing: 1px; }
.h-date { font-size: 12px; color: #7d8da3; }
.h-title { display: flex; align-items: center; gap: 14px; }
.h-title h1 {
  font-size: 26px; font-weight: 700; letter-spacing: 4px; white-space: nowrap;
  background: linear-gradient(180deg, #ffffff 20%, #7dd3fc 100%); -webkit-background-clip: text; background-clip: text; color: transparent;
  filter: drop-shadow(0 0 14px rgba(34, 211, 238, 0.45));
}
.wing { width: 180px; height: 20px; }
.wing path { fill: none; stroke: rgba(34, 211, 238, 0.7); stroke-width: 1.5; }
.wing path.thin { stroke-width: 3; stroke: var(--cy); }
.wing.flip { transform: scaleX(-1); }
.sync { display: flex; align-items: center; gap: 6px; font-size: 12px; color: #34d399; }
.s-cohort-tabs { display: flex; gap: 4px; background: rgba(34, 211, 238, 0.08); border: 1px solid rgba(34, 211, 238, 0.25); padding: 2px; border-radius: 7px; }
.s-cohort-tabs button { border: none; background: transparent; color: #9fb0c6; font-size: 11.5px; font-weight: 600; padding: 3px 9px; border-radius: 5px; cursor: pointer; white-space: nowrap; transition: background-color .15s, color .15s; }
.s-cohort-tabs button.on { background: rgba(34, 211, 238, 0.22); color: #e6f1ff; }
.fs-btn {
  display: flex; align-items: center; gap: 6px; height: 32px; padding: 0 12px; cursor: pointer;
  background: rgba(34, 211, 238, 0.08); border: 1px solid rgba(34, 211, 238, 0.4); color: var(--cy);
  border-radius: 6px; font-size: 12px;
}
.fs-btn:hover { background: rgba(34, 211, 238, 0.18); box-shadow: 0 0 16px rgba(34, 211, 238, 0.3); }

/* KPI */
.kpis { display: grid; grid-template-columns: repeat(6, 1fr); gap: 12px; flex-shrink: 0; }
.kpi {
  position: relative; padding: 10px 16px; border-radius: 8px;
  background: linear-gradient(180deg, rgba(34, 211, 238, 0.06), rgba(34, 211, 238, 0.01));
  border: 1px solid rgba(34, 211, 238, 0.14);
  display: flex; flex-direction: column; gap: 2px;
}
.kpi::before { content: ''; position: absolute; left: 0; top: 10px; bottom: 10px; width: 2px; background: var(--c); box-shadow: 0 0 10px var(--c); }
.k-label { font-size: 12px; color: #8193ab; }
.k-val { font-size: 28px; line-height: 1.1; color: var(--c); text-shadow: 0 0 16px color-mix(in srgb, var(--c) 55%, transparent); }
.k-val small { font-size: 12px; margin-left: 4px; color: #7d8da3; text-shadow: none; }

/* Body */
.body { flex: 1; min-height: 0; display: grid; grid-template-columns: 1fr 2fr 1fr; gap: 12px; }
.col { display: grid; grid-template-rows: repeat(3, 1fr); gap: 12px; min-height: 0; }
.panel {
  position: relative; min-height: 0; display: flex; flex-direction: column; padding: 10px 12px;
  background: linear-gradient(180deg, rgba(8, 20, 38, 0.85), rgba(5, 12, 24, 0.85));
  border: 1px solid rgba(34, 211, 238, 0.12); border-radius: 6px;
}
.panel::before, .panel::after { content: ''; position: absolute; width: 10px; height: 10px; border-color: var(--cy); border-style: solid; }
.panel::before { top: -1px; left: -1px; border-width: 2px 0 0 2px; }
.panel::after { bottom: -1px; right: -1px; border-width: 0 2px 2px 0; }
.p-title {
  font-size: 13.5px; font-weight: 600; letter-spacing: 1px; color: #e6f1ff; padding: 0 0 6px 12px; position: relative;
  border-bottom: 1px solid; border-image: linear-gradient(90deg, rgba(34, 211, 238, 0.5), transparent) 1;
}
.p-title::before { content: ''; position: absolute; left: 0; top: 3px; width: 4px; height: 12px; background: var(--cy); box-shadow: 0 0 8px var(--cy); transform: skewX(-15deg); }
.p-chart { flex: 1; min-height: 0; }

.center { display: grid; grid-template-rows: 1fr 168px; gap: 12px; min-height: 0; }
.map-wrap { position: relative; min-height: 0; }
.map { position: absolute; inset: 0; }
.map-cohort-tabs { position: absolute; top: 8px; right: 8px; z-index: 3; backdrop-filter: blur(8px); background: rgba(6, 16, 32, 0.82); }
.focus {
  position: absolute; top: 6px; left: 6px; width: 236px; padding: 12px 14px; z-index: 2;
  background: linear-gradient(135deg, rgba(8, 24, 44, 0.92), rgba(6, 14, 28, 0.85));
  border: 1px solid rgba(34, 211, 238, 0.3); border-radius: 6px; box-shadow: 0 0 24px rgba(34, 211, 238, 0.12);
}
.f-tag { font-size: 11px; color: #fde047; }
.f-name { font-size: 18px; font-weight: 700; margin: 2px 0; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.f-org { font-size: 11px; color: #7d8da3; margin-bottom: 3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.f-org--last { margin-bottom: 10px; }
.f-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.f-grid div { background: rgba(34, 211, 238, 0.06); border-left: 2px solid rgba(34, 211, 238, 0.5); padding: 4px 8px; }
.f-grid label { display: block; font-size: 10.5px; color: #7d8da3; }
.f-grid b { font-size: 18px; color: var(--cy); font-weight: 500; }
.f-grid small { font-size: 11px; color: #7d8da3; }
.f-years { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 8px; }
.f-years span { font-size: 10.5px; padding: 1px 6px; border: 1px solid rgba(52, 211, 153, 0.4); color: #6ee7b7; border-radius: 3px; }
.dots { position: absolute; bottom: 4px; left: 50%; transform: translateX(-50%); display: flex; gap: 6px; z-index: 2; }
.dots i { width: 16px; height: 3px; background: rgba(148, 163, 184, 0.25); cursor: pointer; transition: all .3s; }
.dots i.on { width: 28px; background: var(--cy); box-shadow: 0 0 8px var(--cy); }

.ticker ul { list-style: none; flex: 1; overflow: hidden; margin-top: 6px; }
.ticker li { display: flex; align-items: center; gap: 10px; font-size: 12px; padding: 3px 0; border-bottom: 1px dashed rgba(148, 163, 184, 0.08); white-space: nowrap; }
.t-time { color: #56657a; font-size: 12px; }
.t-tag { font-size: 10.5px; padding: 0 6px; border-radius: 3px; border: 1px solid; }
.t-tag.c { color: var(--cy); border-color: rgba(34, 211, 238, 0.4); }
.t-tag.r { color: #fb7185; border-color: rgba(251, 113, 133, 0.45); }
.t-tag.v { color: var(--vi); border-color: rgba(167, 139, 250, 0.45); }
.t-tag.g { color: #34d399; border-color: rgba(52, 211, 153, 0.45); }
.t-text { color: #c3d0e0; overflow: hidden; text-overflow: ellipsis; }
.tick-enter-active { transition: all .5s ease; }
.tick-enter-from { opacity: 0; transform: translateY(-10px); background: rgba(34, 211, 238, 0.1); }
.tick-leave-active { display: none; }

.env-list { flex: 1; display: flex; flex-direction: column; justify-content: space-around; padding-top: 4px; min-height: 0; overflow: hidden; }
.env-row { display: grid; grid-template-columns: 72px 1fr 52px; align-items: center; gap: 8px; font-size: 12px; }
.e-name { color: #9fb0c6; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.e-bar { height: 6px; background: rgba(148, 163, 184, 0.08); position: relative; }
.e-bar i { position: absolute; left: 0; top: 0; bottom: 0; background: linear-gradient(90deg, rgba(52, 211, 153, 0.2), #34d399); box-shadow: 0 0 8px rgba(52, 211, 153, 0.5); }
.e-bar i.warn { background: linear-gradient(90deg, rgba(251, 191, 36, 0.2), #fbbf24); box-shadow: 0 0 8px rgba(251, 191, 36, 0.5); }
.e-val { text-align: right; color: #6ee7b7; font-size: 13px; }
.e-val.warn { color: #fbbf24; }

@media (max-width: 1580px) {
  .wing { display: none; }
  .h-title h1 { font-size: 21px; letter-spacing: 2px; }
  .h-time { font-size: 19px; }
  .sync { display: none; }
  .k-val { font-size: 23px; }
}

@media (max-width: 1200px) {
  .h-date { display: none; }
  .h-title h1 { font-size: 18px; letter-spacing: 1px; }
  .kpis { grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .screen { height: auto; min-height: 760px; }
}

@media (max-width: 900px) {
  .screen {
    height: auto;
    min-height: 0;
    overflow: visible;
    padding: 12px;
  }
  .s-head {
    grid-template-columns: 1fr;
    height: auto;
    gap: 8px;
    text-align: center;
  }
  .h-title {
    order: -1;
    justify-content: center;
  }
  .h-title h1 {
    font-size: 18px;
    letter-spacing: 1px;
    white-space: normal;
  }
  .wing {
    display: none;
  }
  .h-side.left,
  .h-side.right {
    justify-content: center;
  }
  .h-time {
    font-size: 18px;
  }
  .kpis {
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
  }
  .k-val {
    font-size: 21px;
  }
  .body {
    grid-template-columns: 1fr;
  }
  .center {
    order: -1;
    grid-template-rows: auto auto;
  }
  .map-wrap {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .map {
    position: relative;
    inset: auto;
    width: 100%;
    height: 280px;
  }
  .map-cohort-tabs { position: absolute; top: 8px; right: 8px; z-index: 3; backdrop-filter: blur(8px); background: rgba(6, 16, 32, 0.82); }
.focus {
    position: static;
    width: 100%;
  }
  .dots {
    position: static;
    transform: none;
    justify-content: center;
    padding: 4px 0;
  }
  .col {
    grid-template-rows: repeat(3, 220px);
  }
  .ticker {
    height: 170px;
  }
}
</style>
