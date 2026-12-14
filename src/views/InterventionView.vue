<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import * as echarts from 'echarts'
import { chartTheme } from '@/theme'
import { INTERVENTION_PROGRAMS } from '@/mock/data'
import { HeartPulse } from 'lucide-vue-next'

const chartRef = ref<HTMLDivElement | null>(null)
let chart: echarts.ECharts | null = null
const onResize = () => chart?.resize()

onMounted(() => {
  if (!chartRef.value) return
  chart = echarts.init(chartRef.value, chartTheme())
  chart.setOption({
    tooltip: { trigger: 'axis' },
    legend: { bottom: 0 },
    grid: { top: 30, left: 50, right: 30, bottom: 40 },
    xAxis: { type: 'category', data: ['基线', '1个月', '3个月', '6个月', '9个月', '12个月'] },
    yAxis: { type: 'value', name: 'FEV1 占预计值 (%)', min: 60, max: 90 },
    series: [
      { name: '干预组', type: 'line', smooth: true, data: [68.2, 69.5, 71.4, 73.0, 73.8, 74.6], lineStyle: { width: 3, color: '#0d9488' }, itemStyle: { color: '#0d9488' }, areaStyle: { color: 'rgba(16,185,129,0.12)' } },
      { name: '对照组', type: 'line', smooth: true, data: [68.5, 68.3, 68.0, 67.6, 67.4, 67.1], lineStyle: { width: 2, type: 'dashed', color: '#a1a1aa' }, itemStyle: { color: '#a1a1aa' } }
    ]
  })
  window.addEventListener('resize', onResize)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  chart?.dispose()
})
</script>

<template>
  <div class="page">
    <div class="program-grid">
      <div v-for="p in INTERVENTION_PROGRAMS" :key="p.id" class="surface-card surface-card--interactive program">
        <div class="p-head">
          <div class="p-icon"><HeartPulse :size="18" /></div>
          <el-tag :type="p.tagColor as any" size="small" effect="light">{{ p.category }}</el-tag>
        </div>
        <div class="p-title">{{ p.title }}</div>
        <div class="p-owner">执行：{{ p.owner }}</div>
        <div class="p-metrics">
          <div><span>入组</span><b class="tabular-nums">{{ p.enrolled }}</b></div>
          <div><span>依从率</span><b class="tabular-nums">{{ p.adherenceRate }}%</b></div>
          <div><span>风险变化</span><b class="good tabular-nums">{{ p.avgRiskDrop }}</b></div>
          <div><span>FEV1</span><b class="good tabular-nums">{{ p.fev1Improvement }}</b></div>
        </div>
      </div>
    </div>

    <div class="surface-card block">
      <h3>呼吸康复干预效果追踪（干预组 vs 对照组）</h3>
      <div ref="chartRef" class="chart"></div>
    </div>
  </div>
</template>

<style scoped>
.page { display: flex; flex-direction: column; gap: 16px; }
.program-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
.program { padding: 18px; display: flex; flex-direction: column; gap: 10px; }
.p-head { display: flex; justify-content: space-between; align-items: center; }
.p-icon { width: 36px; height: 36px; border-radius: 10px; background: var(--ink); color: var(--surface); display: flex; align-items: center; justify-content: center; }
.p-title { font-size: 14px; font-weight: 700; line-height: 1.45; min-height: 60px; }
.p-owner { font-size: 12px; color: var(--ink-3); }
.p-metrics { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.p-metrics div { background: var(--surface-2); border-radius: 10px; padding: 8px 10px; }
.p-metrics span { display: block; font-size: 11px; color: var(--ink-3); }
.p-metrics b { font-size: 16px; font-weight: 800; }
.good { color: var(--accent-ink); }
.block { padding: 18px 20px; }
h3 { font-size: 15px; font-weight: 700; }
.chart { width: 100%; height: 320px; }

@media (max-width: 960px) {
  .program-grid { grid-template-columns: repeat(2, 1fr); gap: 12px; }
}
@media (max-width: 600px) {
  .program-grid { grid-template-columns: 1fr; }
  .program, .block { padding: 14px; }
  .p-title { min-height: 0; }
  .chart { height: 250px; }
}
</style>
