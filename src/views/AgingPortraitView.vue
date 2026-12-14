<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, watch, inject, type Ref } from 'vue'
import { useRoute } from 'vue-router'
import * as echarts from 'echarts'
import { chartTheme } from '@/theme'
import { MINER_RECORDS } from '@/mock/data'
import { Sparkles, Activity, Wind, Dna } from 'lucide-vue-next'

const route = useRoute()
const privacyMasked = inject<Ref<boolean>>('privacyMasked', ref(false))

const selectedId = ref<string>((route.query.id as string) || MINER_RECORDS[0].id)

const currentMiner = computed(
  () => MINER_RECORDS.find((m) => m.id === selectedId.value) || MINER_RECORDS[0]
)

const ageDelta = computed(() => +(currentMiner.value.bioAge - currentMiner.value.age).toFixed(1))

function maskName(name: string) {
  if (!privacyMasked.value) return name
  return name[0] + '*' + (name.length > 2 ? name.slice(-1) : '')
}

const radarRef = ref<HTMLDivElement | null>(null)
const trendRef = ref<HTMLDivElement | null>(null)
let radarChart: echarts.ECharts | null = null
let trendChart: echarts.ECharts | null = null

function renderCharts() {
  const m = currentMiner.value
  if (radarChart) {
    radarChart.setOption({
      tooltip: {},
      radar: {
        radius: '66%',
        indicator: [
          { name: '呼吸肺活力', max: 100 },
          { name: '心血管稳态', max: 100 },
          { name: '糖脂代谢', max: 100 },
          { name: '肝肾解毒', max: 100 },
          { name: '免疫抗炎', max: 100 },
          { name: '骨肌运动', max: 100 }
        ],
        axisName: { fontWeight: 600, fontSize: 12 }
      },
      series: [
        {
          type: 'radar',
          data: [
            {
              value: [
                m.organScores.respiratory,
                m.organScores.cardiovascular,
                m.organScores.metabolic,
                m.organScores.hepatorenal,
                m.organScores.immune,
                m.organScores.musculoskeletal
              ],
              name: '个体多器官年轻态评分',
              areaStyle: { color: 'rgba(17,17,17,0.10)' },
              lineStyle: { color: '#6366f1', width: 2.5 },
              itemStyle: { color: '#6366f1' }
            },
            {
              value: [82, 82, 80, 85, 82, 80],
              name: '同龄健康对照基线',
              lineStyle: { type: 'dashed', color: '#0d9488', width: 1.8 },
              itemStyle: { color: '#0d9488' }
            }
          ]
        }
      ]
    })
  }

  if (trendChart) {
    trendChart.setOption({
      tooltip: { trigger: 'axis' },
      legend: { bottom: 0 },
      grid: { top: 28, left: 46, right: 46, bottom: 36 },
      xAxis: { type: 'category', data: m.historyTrend.map((h) => h.year) },
      yAxis: [
        { type: 'value', name: 'FEV1/FVC (%)', min: 55, max: 95 },
        { type: 'value', name: '衰老加速差 (岁)', min: -3, max: 9 }
      ],
      series: [
        {
          name: '肺功能 FEV1/FVC (%)',
          type: 'line',
          smooth: true,
          lineStyle: { width: 3, color: '#0d9488' },
          itemStyle: { color: '#0d9488' },
          data: m.historyTrend.map((h) => h.fev1Pct)
        },
        {
          name: '生物年龄加速差 (BioAge Gap)',
          type: 'bar',
          yAxisIndex: 1,
          barWidth: 22,
          itemStyle: {
            borderRadius: [6, 6, 0, 0],
            color: (p: any) => (p.value > 2 ? '#e5484d' : '#0d9488')
          },
          data: m.historyTrend.map((h) => h.bioAgeGap)
        }
      ]
    })
  }
}

function handleResize() {
  radarChart?.resize()
  trendChart?.resize()
}

watch(selectedId, () => renderCharts())

onMounted(() => {
  if (radarRef.value) radarChart = echarts.init(radarRef.value, chartTheme())
  if (trendRef.value) trendChart = echarts.init(trendRef.value, chartTheme())
  renderCharts()
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  radarChart?.dispose()
  trendChart?.dispose()
})
</script>

<template>
  <div class="aging-page">
    <!-- Miner Selector Strip -->
    <div class="surface-card miner-strip">
      <span class="strip-label">切换队列受试者画像：</span>
      <div class="miner-pills">
        <button
          v-for="m in MINER_RECORDS"
          :key="m.id"
          class="miner-pill"
          :class="{ 'miner-pill--active': m.id === selectedId }"
          @click="selectedId = m.id"
        >
          <span>{{ maskName(m.name) }}</span>
          <small>{{ m.mineName }}</small>
        </button>
      </div>
    </div>

    <!-- Top Age Clock Cards -->
    <div class="age-cards">
      <div class="surface-card bio-hero">
        <div class="bio-person">
          <div class="person-avatar">{{ maskName(currentMiner.name)[0] }}</div>
          <div>
            <h2>{{ maskName(currentMiner.name) }} · {{ currentMiner.subjectCode }}</h2>
            <p>
              {{ currentMiner.mineName }} · {{ currentMiner.jobType }} · 接尘工龄
              {{ currentMiner.dustExposureYears }} 年 · {{ currentMiner.smokingStatus }}
            </p>
          </div>
        </div>
        <div class="bio-tags">
          <span
            class="age-status-pill"
            :class="ageDelta > 2 ? 'age-status-pill--warn' : 'age-status-pill--good'"
          >
            {{ ageDelta > 2 ? `衰老加速 +${ageDelta} 岁` : `稳态年轻 ${ageDelta} 岁` }}
          </span>
        </div>
      </div>

      <div class="surface-card metric-tile">
        <div class="tile-head"><Activity :size="17" color="var(--ink-3)" /> 实际日历年龄</div>
        <div class="tile-num tabular-nums">{{ currentMiner.age }} <small>岁</small></div>
        <div class="tile-sub">身份证出生队列核算</div>
      </div>

      <div class="surface-card metric-tile">
        <div class="tile-head"><Sparkles :size="17" color="var(--ink)" /> 综合生物学年龄</div>
        <div
          class="tile-num tabular-nums"
          :style="{ color: ageDelta > 2 ? 'var(--danger)' : 'var(--accent-ink)' }"
        >
          {{ currentMiner.bioAge }} <small>岁</small>
        </div>
        <div class="tile-sub">基于 32 项临床生化与表观时钟测算</div>
      </div>

      <div class="surface-card metric-tile">
        <div class="tile-head"><Wind :size="17" color="var(--accent)" /> 呼吸系统肺龄</div>
        <div
          class="tile-num tabular-nums"
          :style="{ color: currentMiner.lungAge > currentMiner.age + 3 ? 'var(--warn)' : 'var(--accent-ink)' }"
        >
          {{ currentMiner.lungAge }} <small>岁</small>
        </div>
        <div class="tile-sub">FEV1/FVC {{ currentMiner.fev1Fvc }}% · 血氧 {{ currentMiner.spO2 }}%</div>
      </div>
    </div>

    <!-- Bottom Charts -->
    <div class="charts-grid">
      <div class="surface-card chart-box">
        <div class="box-title">
          <Dna :size="17" color="var(--ink)" />
          <h3>六大器官系统年轻态雷达画像（对比同龄健康基线）</h3>
        </div>
        <div ref="radarRef" class="chart-canvas"></div>
      </div>

      <div class="surface-card chart-box">
        <div class="box-title">
          <Activity :size="17" color="var(--accent)" />
          <h3>历年随访肺功能与生物年龄加速差（BioAge Gap）纵向轨迹</h3>
        </div>
        <div ref="trendRef" class="chart-canvas"></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.aging-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.miner-strip {
  padding: 12px 18px;
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.strip-label {
  font-size: 13px;
  font-weight: 700;
  color: var(--ink-2);
}

.miner-pills {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.miner-pill {
  border: 1px solid var(--line);
  background: var(--surface-2);
  border-radius: 10px;
  padding: 6px 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 600;
  color: var(--ink-2);
  transition: all 0.18s;
}

.miner-pill small {
  color: var(--ink-3);
  font-weight: 400;
}

.miner-pill--active {
  background: var(--surface-2);
  border-color: var(--accent);
  color: var(--ink);
}

.age-cards {
  display: grid;
  grid-template-columns: 1.7fr 1fr 1fr 1fr;
  gap: 16px;
}

.bio-hero {
  padding: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--hero-bg);
  color: var(--hero-ink);
  border-color: transparent;
}

.bio-person {
  display: flex;
  align-items: center;
  gap: 14px;
}

.person-avatar {
  width: 50px;
  height: 50px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.25);
  font-size: 20px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
}

.bio-person h2 {
  font-size: 17px;
  font-weight: 700;
}

.bio-person p {
  font-size: 12px;
  color: var(--line-strong);
  margin-top: 4px;
}

.age-status-pill {
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.age-status-pill--warn {
  background: rgba(244, 63, 94, 0.25);
  border: 1px solid rgba(251, 113, 133, 0.5);
  color: #fecdd3;
}

.age-status-pill--good {
  background: rgba(16, 185, 129, 0.25);
  border: 1px solid rgba(52, 211, 153, 0.5);
  color: #a7f3d0;
}

.metric-tile {
  padding: 18px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.tile-head {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink-3);
}

.tile-num {
  font-size: 30px;
  font-weight: 800;
  color: var(--ink);
  margin: 6px 0 4px;
}

.tile-num small {
  font-size: 14px;
  font-weight: 600;
}

.tile-sub {
  font-size: 11.5px;
  color: var(--ink-4);
}

.charts-grid {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: 16px;
}

.chart-box {
  padding: 18px 20px;
}

.box-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.box-title h3 {
  font-size: 14.5px;
  font-weight: 700;
}

.chart-canvas {
  width: 100%;
  height: 340px;
}

@media (max-width: 960px) {
  .age-cards {
    grid-template-columns: repeat(2, 1fr);
  }
  .bio-hero {
    grid-column: 1 / -1;
  }
  .charts-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .miner-strip {
    padding: 12px;
  }
  .miner-pills {
    width: 100%;
    overflow-x: auto;
    flex-wrap: nowrap;
    padding-bottom: 2px;
  }
  .miner-pill {
    white-space: nowrap;
    flex-shrink: 0;
  }
  .bio-hero {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
    padding: 16px;
  }
  .metric-tile {
    padding: 14px;
  }
  .tile-num {
    font-size: 23px;
  }
  .chart-box {
    padding: 14px;
  }
  .chart-canvas {
    height: 270px;
  }
}
</style>
