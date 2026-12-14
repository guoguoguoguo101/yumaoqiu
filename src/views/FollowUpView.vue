<script setup lang="ts">
import { ref } from 'vue'
import { FOLLOW_UP_PLANS, MINER_RECORDS } from '@/mock/data'
import { CalendarClock, CheckCircle2, AlertTriangle, Users } from 'lucide-vue-next'
import { ElMessage } from 'element-plus'

const tasks = ref(
  MINER_RECORDS.map((m, i) => ({
    ...m,
    dueDate: ['2025-12-08', '2025-12-10', '2025-12-15', '2025-12-03', '2025-12-20', '2025-12-28'][i],
    taskType: ['肺功能复查', '季度问卷随访', '年度体检随访', '高危加密随访', '诱导痰样本复采', '年度体检随访'][i]
  }))
)

function finishTask(id: string) {
  const t = tasks.value.find((x) => x.id === id)
  if (t) {
    t.followUpStatus = '已完成'
    ElMessage.success('随访记录已登记，结局数据已同步至队列库')
  }
}
</script>

<template>
  <div class="page">
    <div class="stat-row">
      <div class="surface-card stat"><Users :size="22" color="var(--ink)" /><div><span>在随访队列人数</span><b class="tabular-nums">7,170</b></div></div>
      <div class="surface-card stat"><CheckCircle2 :size="22" color="var(--accent)" /><div><span>本季度随访完成率</span><b class="tabular-nums">93.6%</b></div></div>
      <div class="surface-card stat"><CalendarClock :size="22" color="var(--warn)" /><div><span>30天内待随访</span><b class="tabular-nums">264</b></div></div>
      <div class="surface-card stat"><AlertTriangle :size="22" color="var(--danger)" /><div><span>失访 / 结局事件</span><b class="tabular-nums">41 / 18</b></div></div>
    </div>

    <div class="surface-card block">
      <h3>随访计划队列</h3>
      <div class="plan-grid">
        <div v-for="p in FOLLOW_UP_PLANS" :key="p.id" class="plan-card">
          <div class="plan-head">
            <el-tag :type="p.status === '进行中' ? 'primary' : 'info'" size="small">{{ p.status }}</el-tag>
            <span class="plan-cycle">{{ p.cycle }}</span>
          </div>
          <div class="plan-name">{{ p.cohortName }}</div>
          <div class="plan-meta">{{ p.mineScope }} · {{ p.leadHospital }}</div>
          <el-progress :percentage="Math.round((p.completedCount / p.targetCount) * 100)" :stroke-width="8" />
          <div class="plan-foot">
            <span>完成 {{ p.completedCount }} / {{ p.targetCount }}</span>
            <span class="warn">新发异常 {{ p.abnormalFound }}</span>
            <span>截止 {{ p.nextDeadline }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="surface-card block">
      <h3>近期随访任务</h3>
      <el-table :data="tasks" stripe style="margin-top: 12px">
        <el-table-column prop="subjectCode" label="受试者编码" width="160" />
        <el-table-column prop="mineName" label="矿区" width="150" />
        <el-table-column prop="taskType" label="随访类型" width="150" />
        <el-table-column prop="dueDate" label="计划日期" width="120" />
        <el-table-column prop="riskLevel" label="风险等级" width="100" />
        <el-table-column label="状态" width="110">
          <template #default="{ row }">
            <el-tag :type="row.followUpStatus === '已完成' ? 'success' : row.followUpStatus === '干预中' ? 'warning' : 'primary'" effect="light">
              {{ row.followUpStatus }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" min-width="140">
          <template #default="{ row }">
            <el-button link type="primary" :disabled="row.followUpStatus === '已完成'" @click="finishTask(row.id)">登记随访</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<style scoped>
.page { display: flex; flex-direction: column; gap: 16px; }
.stat-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
.stat { padding: 18px 20px; display: flex; align-items: center; gap: 14px; }
.stat span { display: block; font-size: 12.5px; color: var(--ink-3); }
.stat b { font-size: 24px; font-weight: 800; }
.block { padding: 18px 20px; }
h3 { font-size: 15px; font-weight: 700; }
.plan-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-top: 14px; }
.plan-card { border: 1px solid var(--line); border-radius: 14px; padding: 16px; background: var(--surface); display: flex; flex-direction: column; gap: 10px; }
.plan-head { display: flex; justify-content: space-between; align-items: center; }
.plan-cycle { font-size: 12px; color: var(--ink); font-weight: 600; }
.plan-name { font-size: 14px; font-weight: 700; color: var(--ink); line-height: 1.4; }
.plan-meta { font-size: 12px; color: var(--ink-3); }
.plan-foot { display: flex; justify-content: space-between; font-size: 11.5px; color: var(--ink-3); }
.warn { color: var(--danger); font-weight: 600; }

@media (max-width: 900px) {
  .stat-row { grid-template-columns: repeat(2, 1fr); gap: 10px; }
  .plan-grid { grid-template-columns: 1fr; }
}
@media (max-width: 640px) {
  .stat, .block { padding: 14px; }
  .stat b { font-size: 20px; }
}
</style>
