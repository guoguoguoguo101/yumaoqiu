<script setup lang="ts">
import { ref } from 'vue'
import { MINING_AREAS } from '@/mock/data'
import { ElMessage } from 'element-plus'

const roles = [
  { name: '集团超级管理员', scope: '全部矿区', perms: '全部菜单 / 导出审批 / 用户管理', users: 2 },
  { name: '队列研究管理员', scope: '全部矿区（可切换脱敏）', perms: '数据浏览 / 统计分析 / 随访计划', users: 6 },
  { name: '科研分析员', scope: '全部矿区（强制脱敏）', perms: '脱敏数据查询 / 申请导出', users: 14 },
  { name: '矿区医院录入员', scope: '本矿区', perms: '体检录入 / 样本登记 / 随访登记', users: 27 },
  { name: '矿区工会管理员', scope: '本矿区', perms: '环境监测 / 干预执行 / 本矿区看板', users: 9 }
]

const logs = ref([
  { time: '2025-12-02 16:42', user: '雷立健', action: '导出', target: '王庄煤矿体检汇总(脱敏)', result: '审批通过' },
  { time: '2025-12-02 15:10', user: '王医生@潞安总医院', action: '新增', target: '体检报告 x 126', result: '成功' },
  { time: '2025-12-02 11:28', user: '李研究员', action: '查询', target: '高风险名单', result: '成功' },
  { time: '2025-12-01 17:55', user: '张干事@常村工会', action: '上传', target: '2025年环境监测报告', result: '成功' }
])

const nodes = ref(MINING_AREAS.map((m) => ({ ...m, enabled: true })))
const onToggle = (name: string, v: boolean) => ElMessage.info(`${name} 数据同步已${v ? '启用' : '暂停'}`)
</script>

<template>
  <div class="page">
    <div class="surface-card block">
      <h3>矿区机构节点</h3>
      <el-table :data="nodes" stripe style="margin-top: 12px">
        <el-table-column prop="name" label="矿区" width="160" />
        <el-table-column prop="hospital" label="依托医院" min-width="180" />
        <el-table-column prop="custodian" label="数据保存机构" min-width="160" />
        <el-table-column prop="activeWorkers" label="在册人数" width="110" />
        <el-table-column label="数据同步" width="110">
          <template #default="{ row }">
            <el-switch v-model="row.enabled" @change="(v: any) => onToggle(row.name, v)" />
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="two-col">
      <div class="surface-card block">
        <h3>角色与数据权限</h3>
        <el-table :data="roles" style="margin-top: 12px">
          <el-table-column prop="name" label="角色" width="140" />
          <el-table-column prop="scope" label="数据范围" width="170" />
          <el-table-column prop="perms" label="功能权限" min-width="180" />
          <el-table-column prop="users" label="用户数" width="80" />
        </el-table>
      </div>
      <div class="surface-card block">
        <h3>操作审计日志</h3>
        <el-timeline style="margin-top: 16px">
          <el-timeline-item v-for="l in logs" :key="l.time" :timestamp="l.time" placement="top">
            <b>{{ l.user }}</b> {{ l.action }}「{{ l.target }}」 · <span class="ok">{{ l.result }}</span>
          </el-timeline-item>
        </el-timeline>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page { display: flex; flex-direction: column; gap: 16px; }
.block { padding: 18px 20px; }
h3 { font-size: 15px; font-weight: 700; }
.two-col { display: grid; grid-template-columns: 1.4fr 1fr; gap: 16px; }
.ok { color: var(--accent-ink); font-weight: 600; }

@media (max-width: 900px) {
  .two-col { grid-template-columns: 1fr; }
  .block { padding: 14px; }
}
</style>
