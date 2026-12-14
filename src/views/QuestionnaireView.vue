<script setup lang="ts">
import { ref, computed, inject, type Ref } from 'vue'
import {
  MINING_AREAS,
  questionnaireStore,
  type QuestionnaireRecord
} from '@/mock/data'
import {
  ClipboardCheck,
  Sparkles,
  Plus,
  Search,
  AlertTriangle,
  CheckCircle2,
  SlidersHorizontal
} from 'lucide-vue-next'
import { ElMessage } from 'element-plus'

const privacyMasked = inject<Ref<boolean>>('privacyMasked', ref(false))

function maskName(name: string) {
  if (!privacyMasked.value) return name
  return name[0] + '*' + (name.length > 2 ? name.slice(-1) : '')
}

// Filters
const keyword = ref('')
const mineFilter = ref('ALL')
const qcFilter = ref('ALL')
const smokingFilter = ref('ALL')
const mmrcFilter = ref<number | 'ALL'>('ALL')

const filteredList = computed(() =>
  questionnaireStore.value.filter((q) => {
    const okMine = mineFilter.value === 'ALL' || q.mineName === mineFilter.value
    const okQc = qcFilter.value === 'ALL' || q.qcStatus === qcFilter.value
    const okSmoke = smokingFilter.value === 'ALL' || q.smokingStatus === smokingFilter.value
    const okMmrc = mmrcFilter.value === 'ALL' || q.dyspneaMmrc >= Number(mmrcFilter.value)
    const kw = keyword.value.trim().toLowerCase()
    const okKw =
      !kw ||
      q.qCode.toLowerCase().includes(kw) ||
      q.subjectCode.toLowerCase().includes(kw) ||
      q.minerName.toLowerCase().includes(kw)
    return okMine && okQc && okSmoke && okMmrc && okKw
  })
)

const stats = computed(() => {
  const all = questionnaireStore.value
  return {
    total: all.length,
    passed: all.filter((q) => q.qcStatus === '质控通过').length,
    pending: all.filter((q) => q.qcStatus === '待复核').length,
    anomaly: all.filter((q) => q.qcStatus === '逻辑异常').length,
    highSymptom: all.filter((q) => q.dyspneaMmrc >= 2).length
  }
})

function resetFilters() {
  keyword.value = ''
  mineFilter.value = 'ALL'
  qcFilter.value = 'ALL'
  smokingFilter.value = 'ALL'
  mmrcFilter.value = 'ALL'
}

// Automatic batch QC & symptom score calculation
function calcScore(q: Pick<QuestionnaireRecord, 'dustYears' | 'packYears' | 'coughSymptom' | 'dyspneaMmrc' | 'maskCompliance'>) {
  const coughPts = q.coughSymptom === '慢性咳痰' ? 22 : q.coughSymptom === '偶发干咳' ? 10 : 0
  const maskPts = q.maskCompliance === '佩戴不足' ? 14 : q.maskCompliance === '偶尔摘除' ? 6 : 0
  return Math.min(100, Math.round(q.dustYears * 1.3 + q.packYears * 0.8 + q.dyspneaMmrc * 15 + coughPts + maskPts))
}

function runBatchAutoQc() {
  let fixedCount = 0
  questionnaireStore.value.forEach((q) => {
    q.symptomScore = calcScore(q)
    if (q.smokingStatus === '从不吸烟' && q.packYears > 0) {
      q.qcStatus = '逻辑异常'
      q.qcIssue = `吸烟状态为“从不吸烟”但包年=${q.packYears}，请人工纠偏`
    } else if (q.completeness >= 95 && q.dyspneaMmrc < 3) {
      if (q.qcStatus !== '质控通过') fixedCount++
      q.qcStatus = '质控通过'
      q.qcIssue = '自动质控校验通过'
    }
  })
  ElMessage.success(`已完成全量问卷规则质控与症状重算，自动放行 ${fixedCount} 份合规问卷`)
}

// Single record processing drawer
const editDrawer = ref(false)
const editingRow = ref<QuestionnaireRecord | null>(null)

function openProcessDrawer(row: QuestionnaireRecord) {
  editingRow.value = { ...row }
  editDrawer.value = true
}

function saveProcessedRow() {
  if (!editingRow.value) return
  const r = editingRow.value
  if (r.smokingStatus === '从不吸烟' && r.packYears > 0) {
    ElMessage.warning('仍存在逻辑冲突：从不吸烟者“吸烟包年”须为 0，或改为已戒烟/当前吸烟')
    return
  }
  r.symptomScore = calcScore(r)
  r.completeness = 100
  r.qcStatus = '质控通过'
  r.qcIssue = '人工复核纠偏通过'
  const idx = questionnaireStore.value.findIndex((x) => x.id === r.id)
  if (idx > -1) questionnaireStore.value[idx] = { ...r }
  editDrawer.value = false
  ElMessage.success(`问卷 ${r.qCode} 已完成纠偏并标记为“质控通过”`)
}

// New questionnaire dialog
const createDialog = ref(false)
const newForm = ref({
  subjectCode: 'LA-WZ-20250988',
  minerName: '梁志鹏',
  mineName: '王庄煤矿',
  jobType: '综采支护工',
  dustYears: 12,
  smokingStatus: '已戒烟' as QuestionnaireRecord['smokingStatus'],
  packYears: 8,
  maskCompliance: '全程规范佩戴' as QuestionnaireRecord['maskCompliance'],
  coughSymptom: '偶发干咳' as QuestionnaireRecord['coughSymptom'],
  dyspneaMmrc: 1 as QuestionnaireRecord['dyspneaMmrc'],
  sleepHours: 7.0
})

function submitNewQuestionnaire() {
  const f = newForm.value
  const hasConflict = f.smokingStatus === '从不吸烟' && f.packYears > 0
  const rec: QuestionnaireRecord = {
    id: `Q-${Date.now()}`,
    qCode: `QN-2025-${Math.floor(10000 + Math.random() * 89999)}`,
    subjectCode: f.subjectCode,
    minerName: f.minerName,
    mineName: f.mineName,
    jobType: f.jobType,
    dustYears: f.dustYears,
    smokingStatus: f.smokingStatus,
    packYears: f.packYears,
    maskCompliance: f.maskCompliance,
    coughSymptom: f.coughSymptom,
    dyspneaMmrc: f.dyspneaMmrc,
    sleepHours: f.sleepHours,
    symptomScore: calcScore(f),
    completeness: 100,
    qcStatus: hasConflict ? '逻辑异常' : '质控通过',
    qcIssue: hasConflict ? '从不吸烟与吸烟包年冲突' : '在线实时质控通过',
    filledAt: '2025-12-02 19:58'
  }
  questionnaireStore.value.unshift(rec)
  createDialog.value = false
  ElMessage.success(`已录入问卷 ${rec.qCode}，症状评分 ${rec.symptomScore} 分（${rec.qcStatus}）`)
}
</script>

<template>
  <div class="q-page">
    <!-- Top Stats -->
    <div class="q-stats">
      <div class="surface-card q-stat">
        <span>样本队列问卷库</span>
        <b class="tabular-nums">{{ (18226 + stats.total).toLocaleString() }} <small>份</small></b>
      </div>
      <div class="surface-card q-stat">
        <span>当前列表质控通过</span>
        <b class="tabular-nums ok">{{ stats.passed }} / {{ stats.total }}</b>
      </div>
      <div class="surface-card q-stat">
        <span>待人工复核 / 逻辑冲突</span>
        <b class="tabular-nums warn">{{ stats.pending }} / {{ stats.anomaly }}</b>
      </div>
      <div class="surface-card q-stat">
        <span>呼吸困难 mMRC ≥ 2级</span>
        <b class="tabular-nums danger">{{ stats.highSymptom }} <small>人</small></b>
      </div>
    </div>

    <!-- Filter & Processing Toolbar -->
    <div class="surface-card toolbar-card">
      <div class="filters-row">
        <div class="search-box">
          <Search :size="15" />
          <input v-model="keyword" placeholder="搜索问卷编号、受试者编码或矿工姓名..." />
        </div>

        <el-select v-model="mineFilter" style="width: 160px">
          <el-option label="全部矿区" value="ALL" />
          <el-option v-for="m in MINING_AREAS" :key="m.id" :label="m.name" :value="m.name" />
        </el-select>

        <el-select v-model="qcFilter" style="width: 145px">
          <el-option label="全部质控状态" value="ALL" />
          <el-option label="质控通过" value="质控通过" />
          <el-option label="待复核" value="待复核" />
          <el-option label="逻辑异常" value="逻辑异常" />
        </el-select>

        <el-select v-model="smokingFilter" style="width: 140px">
          <el-option label="全部吸烟史" value="ALL" />
          <el-option label="从不吸烟" value="从不吸烟" />
          <el-option label="已戒烟" value="已戒烟" />
          <el-option label="当前吸烟" value="当前吸烟" />
        </el-select>

        <el-select v-model="mmrcFilter" style="width: 155px">
          <el-option label="全部 mMRC 分级" value="ALL" />
          <el-option label="mMRC ≥ 1 级" :value="1" />
          <el-option label="mMRC ≥ 2 级(重点)" :value="2" />
          <el-option label="mMRC ≥ 3 级(高危)" :value="3" />
        </el-select>

        <el-button @click="resetFilters">重置</el-button>
      </div>

      <div class="action-row">
        <span class="result-tip">
          <SlidersHorizontal :size="14" /> 当前筛选出 <b>{{ filteredList.length }}</b> 份流调问卷
        </span>
        <div class="btns">
          <el-button @click="runBatchAutoQc">
            <Sparkles :size="15" style="margin-right: 6px" />
            批量规则质控与症状评分重算
          </el-button>
          <el-button type="primary" @click="createDialog = true">
            <Plus :size="15" style="margin-right: 6px" />
            录入新问卷
          </el-button>
        </div>
      </div>
    </div>

    <!-- Questionnaire Data Table -->
    <div class="surface-card table-card">
      <el-table :data="filteredList" stripe>
        <el-table-column prop="qCode" label="问卷编号" width="145" />
        <el-table-column label="矿工姓名" width="95">
          <template #default="{ row }">
            <strong>{{ maskName(row.minerName) }}</strong>
          </template>
        </el-table-column>
        <el-table-column prop="mineName" label="所属矿区" width="145" />
        <el-table-column prop="jobType" label="工种" width="120" />
        <el-table-column label="吸烟史(包年)" width="135">
          <template #default="{ row }">
            {{ row.smokingStatus }} ({{ row.packYears }})
          </template>
        </el-table-column>
        <el-table-column prop="maskCompliance" label="防尘口罩佩戴" width="125" />
        <el-table-column prop="coughSymptom" label="咳嗽咳痰" width="105" />
        <el-table-column label="mMRC分级" width="100">
          <template #default="{ row }">
            <span class="tabular-nums" :class="{ danger: row.dyspneaMmrc >= 2 }">
              {{ row.dyspneaMmrc }} 级
            </span>
          </template>
        </el-table-column>
        <el-table-column label="症状总评分" width="105">
          <template #default="{ row }">
            <b class="tabular-nums">{{ row.symptomScore }} 分</b>
          </template>
        </el-table-column>
        <el-table-column label="质控状态" width="110">
          <template #default="{ row }">
            <el-tag
              :type="
                row.qcStatus === '质控通过'
                  ? 'success'
                  : row.qcStatus === '逻辑异常'
                    ? 'danger'
                    : 'warning'
              "
            >
              {{ row.qcStatus }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="qcIssue" label="质控诊断说明" min-width="200" show-overflow-tooltip />
        <el-table-column label="问卷处理" width="115" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openProcessDrawer(row)">
              复核纠偏
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- Drawer: Review & Fix Questionnaire -->
    <el-drawer v-model="editDrawer" title="流调问卷复核与逻辑纠偏处理" size="460px">
      <div v-if="editingRow" class="drawer-form">
        <div class="qc-banner" :class="{ bad: editingRow.qcStatus !== '质控通过' }">
          <AlertTriangle v-if="editingRow.qcStatus !== '质控通过'" :size="16" />
          <CheckCircle2 v-else :size="16" />
          <span>{{ editingRow.qcIssue }}</span>
        </div>

        <el-form label-position="top">
          <el-form-item label="受试者信息">
            <el-input :model-value="`${maskName(editingRow.minerName)} (${editingRow.subjectCode}) · ${editingRow.mineName}`" disabled />
          </el-form-item>
          <el-form-item label="吸烟状况（纠偏项）">
            <el-radio-group v-model="editingRow.smokingStatus">
              <el-radio-button value="从不吸烟">从不吸烟</el-radio-button>
              <el-radio-button value="已戒烟">已戒烟</el-radio-button>
              <el-radio-button value="当前吸烟">当前吸烟</el-radio-button>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="累计吸烟包年（每天包数 × 吸烟年数）">
            <el-input-number v-model="editingRow.packYears" :min="0" :max="80" />
          </el-form-item>
          <el-form-item label="井下防尘口罩规范佩戴依从性">
            <el-select v-model="editingRow.maskCompliance" style="width: 100%">
              <el-option label="全程规范佩戴" value="全程规范佩戴" />
              <el-option label="偶尔摘除" value="偶尔摘除" />
              <el-option label="佩戴不足" value="佩戴不足" />
            </el-select>
          </el-form-item>
          <el-form-item label="慢性咳嗽咳痰症状">
            <el-select v-model="editingRow.coughSymptom" style="width: 100%">
              <el-option label="无症状" value="无症状" />
              <el-option label="偶发干咳" value="偶发干咳" />
              <el-option label="慢性咳痰" value="慢性咳痰" />
            </el-select>
          </el-form-item>
          <el-form-item label="mMRC 呼吸困难量表分级 (0~4级)">
            <el-slider v-model="editingRow.dyspneaMmrc" :min="0" :max="4" :step="1" show-stops />
          </el-form-item>
        </el-form>

        <div class="drawer-btns">
          <el-button type="primary" @click="saveProcessedRow">
            <ClipboardCheck :size="15" style="margin-right: 6px" />
            保存纠偏并标记质控通过
          </el-button>
          <el-button @click="editDrawer = false">取消</el-button>
        </div>
      </div>
    </el-drawer>

    <!-- Dialog: Add New Questionnaire -->
    <el-dialog v-model="createDialog" title="在线录入煤矿工人职业健康问卷" width="540px">
      <el-form label-width="130px">
        <el-form-item label="受试者编码">
          <el-input v-model="newForm.subjectCode" />
        </el-form-item>
        <el-form-item label="矿工姓名">
          <el-input v-model="newForm.minerName" />
        </el-form-item>
        <el-form-item label="所属矿区">
          <el-select v-model="newForm.mineName" style="width: 100%">
            <el-option v-for="m in MINING_AREAS" :key="m.id" :label="m.name" :value="m.name" />
          </el-select>
        </el-form-item>
        <el-form-item label="工种岗位">
          <el-input v-model="newForm.jobType" />
        </el-form-item>
        <el-form-item label="井下接尘年限">
          <el-input-number v-model="newForm.dustYears" :min="0" :max="40" />
        </el-form-item>
        <el-form-item label="吸烟状态">
          <el-radio-group v-model="newForm.smokingStatus">
            <el-radio value="从不吸烟">从不吸烟</el-radio>
            <el-radio value="已戒烟">已戒烟</el-radio>
            <el-radio value="当前吸烟">当前吸烟</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="吸烟包年">
          <el-input-number v-model="newForm.packYears" :min="0" :max="80" />
        </el-form-item>
        <el-form-item label="咳嗽症状">
          <el-select v-model="newForm.coughSymptom" style="width: 100%">
            <el-option label="无症状" value="无症状" />
            <el-option label="偶发干咳" value="偶发干咳" />
            <el-option label="慢性咳痰" value="慢性咳痰" />
          </el-select>
        </el-form-item>
        <el-form-item label="mMRC 分级">
          <el-input-number v-model="newForm.dyspneaMmrc" :min="0" :max="4" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createDialog = false">取消</el-button>
        <el-button type="primary" @click="submitNewQuestionnaire">提交并自动质控</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.q-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.q-stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}

.q-stat {
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.q-stat span {
  font-size: 12.5px;
  color: var(--ink-3);
}

.q-stat b {
  font-size: 26px;
  font-weight: 750;
}

.q-stat small {
  font-size: 13px;
  font-weight: 500;
  color: var(--ink-3);
}

.ok {
  color: var(--accent-ink);
}
.warn {
  color: var(--warn);
}
.danger {
  color: var(--danger);
  font-weight: 700;
}

.toolbar-card,
.table-card {
  padding: 18px 20px;
}

.filters-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.search-box {
  flex: 1;
  min-width: 240px;
  height: 32px;
  padding: 0 10px;
  border-radius: 10px;
  border: 1px solid var(--line);
  background: var(--surface);
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--ink-4);
}

.search-box input {
  border: none;
  outline: none;
  background: transparent;
  width: 100%;
  font-size: 13px;
  color: var(--ink);
}

.action-row {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px dashed var(--line);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.result-tip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  color: var(--ink-3);
}

.btns {
  display: flex;
  gap: 10px;
}

.drawer-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.qc-banner {
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--accent-soft);
  color: var(--accent-ink);
  font-size: 12.5px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}

.qc-banner.bad {
  background: rgba(229, 72, 77, 0.12);
  color: var(--danger);
}

.drawer-btns {
  display: flex;
  gap: 10px;
  margin-top: 8px;
}

@media (max-width: 768px) {
  .q-stats {
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }
  .q-stat {
    padding: 12px 14px;
  }
  .q-stat b {
    font-size: 20px;
  }
  .toolbar-card,
  .table-card {
    padding: 14px;
  }
  .search-box {
    min-width: 100%;
  }
  .action-row {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }
  .btns {
    flex-direction: column;
  }
}
</style>
