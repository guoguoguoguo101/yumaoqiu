<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, inject, type Ref } from 'vue'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts'
import { chartTheme } from '@/theme'
import { MINING_AREAS, MINER_RECORDS } from '@/mock/data'
import { ElMessage } from 'element-plus'

const router = useRouter()
const privacyMasked = inject<Ref<boolean>>('privacyMasked', ref(false))
const scatterRef = ref<HTMLDivElement | null>(null)
let scatterChart: echarts.ECharts | null = null

function maskName(name: string) {
  if (!privacyMasked.value) return name
  return name[0] + '*' + (name.length > 2 ? name.slice(-1) : '')
}

function assignIntervention(name: string) {
  ElMessage.success(`已将受试者 ${maskName(name)} 纳入重点呼吸康复与个体防护干预队列`)
}

onMounted(() => {
  if (scatterRef.value) {
    scatterChart = echarts.init(scatterRef.value, chartTheme())
    scatterChart.setOption({
      tooltip: {
        formatter: (p: any) =>
          `<b>${p.data[3]}</b><br/>接尘工龄：${p.data[0]} 年<br/>风险评分：${p.data[1]} 分`
      },
      grid: { top: 30, left: 50, right: 30, bottom: 40 },
      xAxis: { name: '井下接尘工龄 (年)', type: 'value', splitLine: { lineStyle: { type: 'dashed' } } },
      yAxis: { name: '尘肺/慢阻肺综合风险分', type: 'value', max: 100 },
      series: [
        {
          type: 'scatter',
          symbolSize: (val: any) => Math.max(18, val[2] / 3),
          itemStyle: {
            color: (p: any) =>
              p.data[1] >= 75 ? '#e5484d' : p.data[1] >= 50 ? '#f59e0b' : '#0d9488'
          },
          data: MINER_RECORDS.map((m) => [
            m.dustExposureYears,
            m.riskScore,
            m.bioAge,
            `${m.mineName} - ${m.subjectCode}`
          ])
        }
      ]
    })
  }
})

onBeforeUnmount(() => {
  scatterChart?.dispose()
})
</script>

<template>
  <div class="risk-page">
    <div class="risk-top-grid">
      <div class="surface-card chart-panel">
        <h3>接尘暴露年限 × 职业呼吸疾病多因子风险分布矩阵</h3>
        <div ref="scatterRef" class="scatter-canvas"></div>
      </div>

      <div class="surface-card mine-risk-panel">
        <h3>各矿区高危预警人数分布</h3>
        <div class="mine-risk-list">
          <div v-for="m in MINING_AREAS.slice(0, 6)" :key="m.id" class="mine-risk-row">
            <span>{{ m.name }}</span>
            <div class="bar-wrap">
              <div class="bar-inner" :style="{ width: `${(m.highRiskCount / 150) * 100}%` }"></div>
            </div>
            <strong class="tabular-nums">{{ m.highRiskCount }} 人</strong>
          </div>
        </div>
      </div>
    </div>

    <div class="surface-card table-panel">
      <h3>重点高危与中危矿工预警清单（模型版本：PneumoRisk-v2.4）</h3>
      <el-table :data="MINER_RECORDS" stripe style="margin-top: 12px">
        <el-table-column prop="subjectCode" label="受试者编码" width="155" />
        <el-table-column label="姓名" width="100">
          <template #default="{ row }">{{ maskName(row.name) }}</template>
        </el-table-column>
        <el-table-column prop="mineName" label="所属矿区" width="145" />
        <el-table-column prop="dustExposureYears" label="接尘年限" width="100" />
        <el-table-column prop="fev1Fvc" label="FEV1/FVC (%)" width="130" />
        <el-table-column prop="riskScore" label="综合风险评分" width="130" />
        <el-table-column prop="riskLevel" label="预警等级" width="110">
          <template #default="{ row }">
            <el-tag
              :type="row.riskLevel === '高风险' ? 'danger' : row.riskLevel === '中风险' ? 'warning' : 'success'"
            >
              {{ row.riskLevel }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="闭环处置建议" min-width="200">
          <template #default="{ row }">
            <el-button link type="primary" @click="assignIntervention(row.name)">转入干预</el-button>
            <el-button link @click="router.push({ path: '/aging', query: { id: row.id } })">
              查看画像
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<style scoped>
.risk-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.risk-top-grid {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 16px;
}

.chart-panel,
.mine-risk-panel,
.table-panel {
  padding: 18px 20px;
}

h3 {
  font-size: 15px;
  font-weight: 700;
}

.scatter-canvas {
  width: 100%;
  height: 270px;
}

.mine-risk-list {
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.mine-risk-row {
  display: grid;
  grid-template-columns: 130px 1fr 60px;
  align-items: center;
  gap: 10px;
  font-size: 13px;
}

.bar-wrap {
  height: 8px;
  background: var(--surface-2);
  border-radius: 999px;
  overflow: hidden;
}

.bar-inner {
  height: 100%;
  background: var(--danger);
  border-radius: 999px;
}

@media (max-width: 900px) {
  .risk-top-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .chart-panel,
  .mine-risk-panel,
  .table-panel {
    padding: 14px;
  }
  .mine-risk-row {
    grid-template-columns: 105px 1fr 50px;
    font-size: 12px;
  }
}
</style>
