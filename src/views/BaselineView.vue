<script setup lang="ts">
import { ref, computed, inject, type Ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  MINING_AREAS,
  minerStore,
  bioSampleStore,
  type MinerRecord,
  type BioSampleRecord
} from '@/mock/data'
import { Search, Plus, Snowflake, Sparkles, Download, RotateCcw } from 'lucide-vue-next'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()
const privacyMasked = inject<Ref<boolean>>('privacyMasked', ref(false))

const activeTab = ref<'samples' | 'biobank' | 'miners' | 'env'>('samples')

function maskName(name: string) {
  if (!privacyMasked.value) return name
  return name[0] + '*' + (name.length > 2 ? name.slice(-1) : '')
}

// ==================== Tab 1: 生物样本记录（多维筛选） ====================
const sampleKw = ref((route.query.q as string) || '')
const sampleMine = ref('ALL')
const sampleType = ref('ALL')
const sampleStatus = ref('ALL')
const sampleQuality = ref('ALL')

const filteredSamples = computed(() =>
  bioSampleStore.value.filter((s) => {
    const okMine = sampleMine.value === 'ALL' || s.mineName === sampleMine.value
    const okType = sampleType.value === 'ALL' || s.sampleType === sampleType.value
    const okStatus = sampleStatus.value === 'ALL' || s.status === sampleStatus.value
    const okQuality = sampleQuality.value === 'ALL' || s.qualityGrade === sampleQuality.value
    const q = sampleKw.value.trim().toLowerCase()
    const okKw =
      !q ||
      s.barcode.toLowerCase().includes(q) ||
      s.subjectCode.toLowerCase().includes(q) ||
      s.minerName.toLowerCase().includes(q) ||
      s.boxCode.toLowerCase().includes(q) ||
      s.wellPos.toLowerCase().includes(q)
    return okMine && okType && okStatus && okQuality && okKw
  })
)

function resetSampleFilters() {
  sampleKw.value = ''
  sampleMine.value = 'ALL'
  sampleType.value = 'ALL'
  sampleStatus.value = 'ALL'
  sampleQuality.value = 'ALL'
}

function checkoutSample(row: BioSampleRecord) {
  row.status = '已出库'
  row.freezeThawCount += 1
  row.remainUl = Math.max(0, row.remainUl - 150)
  ElMessage.success(`样本 ${row.barcode} 已登记科研领用出库（冻融次数 +1）`)
}

function locateInBox(row: BioSampleRecord) {
  selectedFreezer.value = `${row.freezerName} · ${row.boxCode}`
  const r = row.wellPos[0] || 'C'
  const c = Number(row.wellPos.slice(1)) || 4
  activeWell.value = { row: r, col: c }
  activeTab.value = 'biobank'
}

function exportFilteredSamples() {
  const rows = filteredSamples.value
  if (!rows.length) {
    ElMessage.warning('当前筛选下无样本可导出')
    return
  }
  const headers = ['样本条码,受试者编码,姓名,所属矿区,样本类型,剩余容量(uL),冻存冰箱,盒号,孔位,采集日期,质控等级,状态']
  const lines = rows.map(
    (s) =>
      `${s.barcode},${s.subjectCode},${maskName(s.minerName)},${s.mineName},${s.sampleType},${s.remainUl},${s.freezerName},${s.boxCode},${s.wellPos},${s.collectedDate},${s.qualityGrade},${s.status}`
  )
  const blob = new Blob(['\uFEFF' + headers.concat(lines).join('\r\n')], {
    type: 'text/csv;charset=utf-8'
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `潞安煤矿生物样本筛选记录_${Date.now()}.csv`
  a.click()
  URL.revokeObjectURL(url)
  ElMessage.success(`已导出当前筛选的 ${rows.length} 条生物样本记录`)
}

// Add sample dialog
const sampleDialog = ref(false)
const sampleForm = ref({
  subjectCode: 'LA-WZ-20251208',
  minerName: '许国栋',
  mineName: '王庄煤矿',
  sampleType: '全血' as BioSampleRecord['sampleType'],
  volumeUl: 500,
  freezerName: 'B1-超低温冰箱01 (-80℃)',
  boxCode: '架A-盒08',
  wellPos: 'D6'
})

function addNewSample() {
  const f = sampleForm.value
  const item: BioSampleRecord = {
    id: `BS-${Date.now()}`,
    barcode: `BIO-LA-2025-${f.wellPos}${Math.floor(10 + Math.random() * 89)}`,
    subjectCode: f.subjectCode,
    minerName: f.minerName,
    mineName: f.mineName,
    sampleType: f.sampleType,
    volumeUl: f.volumeUl,
    remainUl: f.volumeUl,
    freezerName: f.freezerName,
    boxCode: f.boxCode,
    wellPos: f.wellPos,
    collectedDate: '2025-12-02',
    freezeThawCount: 0,
    qualityGrade: 'A级合格',
    status: '在库'
  }
  bioSampleStore.value.unshift(item)
  sampleDialog.value = false
  ElMessage.success(`生物样本 ${item.barcode} 已扫码入库！`)
}

// ==================== Tab 2: 9x9 Biobank Cryo-box ====================
const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I']
const cols = [1, 2, 3, 4, 5, 6, 7, 8, 9]
const selectedFreezer = ref('B1-超低温冰箱01 (-80℃) · 架A-盒08')
const activeWell = ref({ row: 'C', col: 4 })

function getWellState(rIdx: number, cIdx: number) {
  const seed = (rIdx * 9 + cIdx) % 7
  if (seed === 5) return 'empty'
  if (seed === 2) return 'dna'
  if (seed === 0) return 'plasma'
  return 'blood'
}

// ==================== Tab 3: 煤矿工人基线档案（多维筛选） ====================
const keyword = ref('')
const mineFilter = ref('ALL')
const riskFilter = ref('ALL')
const minDust = ref(0)

const filteredMiners = computed(() =>
  minerStore.value.filter((m) => {
    const matchMine = mineFilter.value === 'ALL' || m.mineName === mineFilter.value
    const matchRisk = riskFilter.value === 'ALL' || m.riskLevel === riskFilter.value
    const matchDust = m.dustExposureYears >= minDust.value
    const q = keyword.value.trim().toLowerCase()
    const matchQ =
      !q ||
      m.name.toLowerCase().includes(q) ||
      m.subjectCode.toLowerCase().includes(q) ||
      m.jobType.toLowerCase().includes(q) ||
      m.mineName.toLowerCase().includes(q)
    return matchMine && matchRisk && matchDust && matchQ
  })
)

function goAgingPortrait(miner: MinerRecord) {
  router.push({ path: '/aging', query: { id: miner.id } })
}
</script>

<template>
  <div class="subpage">
    <div class="surface-card page-top-bar">
      <div class="tab-pills">
        <button
          class="seg-btn"
          :class="{ 'seg-btn--active': activeTab === 'samples' }"
          @click="activeTab = 'samples'"
        >
          生物样本记录 ({{ bioSampleStore.length }})
        </button>
        <button
          class="seg-btn"
          :class="{ 'seg-btn--active': activeTab === 'biobank' }"
          @click="activeTab = 'biobank'"
        >
          -80℃ 冻存盒孔位图
        </button>
        <button
          class="seg-btn"
          :class="{ 'seg-btn--active': activeTab === 'miners' }"
          @click="activeTab = 'miners'"
        >
          煤矿工人基线档案 ({{ minerStore.length }})
        </button>
        <button
          class="seg-btn"
          :class="{ 'seg-btn--active': activeTab === 'env' }"
          @click="activeTab = 'env'"
        >
          矿井环境监测台账
        </button>
      </div>

      <div class="action-group">
        <el-button @click="router.push('/data-hub')">
          批量数据接入 / 提取
        </el-button>
        <el-button type="primary" @click="sampleDialog = true">
          <Plus :size="15" style="margin-right: 5px" />
          新增生物样本入库
        </el-button>
      </div>
    </div>

    <!-- ==================== Tab 1: Biobank Sample Records with Multi-Filters ==================== -->
    <div v-if="activeTab === 'samples'" class="surface-card content-box">
      <div class="filter-bar">
        <div class="search-input-wrap">
          <Search :size="15" />
          <input
            v-model="sampleKw"
            placeholder="搜索样本条码、受试者编码、姓名、盒号或孔位..."
          />
        </div>

        <el-select v-model="sampleMine" style="width: 165px" placeholder="所属矿区">
          <el-option label="全部 5 大煤矿" value="ALL" />
          <el-option v-for="m in MINING_AREAS" :key="m.id" :label="m.name" :value="m.name" />
        </el-select>

        <el-select v-model="sampleType" style="width: 135px" placeholder="样本类型">
          <el-option label="全部样本类型" value="ALL" />
          <el-option label="全血" value="全血" />
          <el-option label="血浆" value="血浆" />
          <el-option label="血清" value="血清" />
          <el-option label="DNA" value="DNA" />
          <el-option label="诱导痰" value="诱导痰" />
          <el-option label="尿液" value="尿液" />
        </el-select>

        <el-select v-model="sampleStatus" style="width: 125px" placeholder="在库状态">
          <el-option label="全部状态" value="ALL" />
          <el-option label="在库" value="在库" />
          <el-option label="待质检" value="待质检" />
          <el-option label="已出库" value="已出库" />
        </el-select>

        <el-select v-model="sampleQuality" style="width: 130px" placeholder="质控等级">
          <el-option label="全部质控" value="ALL" />
          <el-option label="A级合格" value="A级合格" />
          <el-option label="轻度溶血" value="轻度溶血" />
          <el-option label="待复检" value="待复检" />
        </el-select>

        <el-button @click="resetSampleFilters">
          <RotateCcw :size="14" style="margin-right: 4px" />
          重置
        </el-button>

        <el-button @click="exportFilteredSamples">
          <Download :size="14" style="margin-right: 4px" />
          导出筛选 ({{ filteredSamples.length }})
        </el-button>
      </div>

      <el-table :data="filteredSamples" stripe style="width: 100%">
        <el-table-column prop="barcode" label="样本条码" width="180" />
        <el-table-column prop="subjectCode" label="受试者编码" width="150" />
        <el-table-column label="矿工姓名" width="95">
          <template #default="{ row }">
            <strong>{{ maskName(row.minerName) }}</strong>
          </template>
        </el-table-column>
        <el-table-column prop="mineName" label="所属矿区" width="140" />
        <el-table-column label="样本类型" width="95">
          <template #default="{ row }">
            <span class="sample-chip">{{ row.sampleType }}</span>
          </template>
        </el-table-column>
        <el-table-column label="余量/总量" width="120">
          <template #default="{ row }">
            <span class="tabular-nums">{{ row.remainUl }}/{{ row.volumeUl }} μL</span>
          </template>
        </el-table-column>
        <el-table-column label="冻存位置" min-width="215">
          <template #default="{ row }">
            <span class="pos-link" @click="locateInBox(row)">
              {{ row.freezerName.split(' ')[0] }} · {{ row.boxCode }} · <b>{{ row.wellPos }}</b>
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="collectedDate" label="采集日期" width="110" />
        <el-table-column prop="qualityGrade" label="质量分级" width="100" />
        <el-table-column label="在库状态" width="95">
          <template #default="{ row }">
            <el-tag
              :type="row.status === '在库' ? 'success' : row.status === '待质检' ? 'warning' : 'info'"
            >
              {{ row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="locateInBox(row)">定位孔位</el-button>
            <el-button
              link
              :disabled="row.status === '已出库'"
              @click="checkoutSample(row)"
            >
              出库
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- ==================== Tab 2: 9x9 Visual Cryo-Box ==================== -->
    <div v-else-if="activeTab === 'biobank'" class="biobank-layout">
      <div class="surface-card cryo-card">
        <div class="cryo-header">
          <div class="cryo-title">
            <Snowflake :size="18" />
            <span>{{ selectedFreezer }}</span>
          </div>
          <div class="cryo-legend">
            <span><i class="dot dot--blood"></i>全血/红细胞</span>
            <span><i class="dot dot--plasma"></i>血浆/血清</span>
            <span><i class="dot dot--dna"></i>基因组DNA</span>
            <span><i class="dot dot--empty"></i>空闲孔位</span>
          </div>
        </div>

        <div class="cryo-grid">
          <template v-for="(r, rIdx) in rows" :key="r">
            <div
              v-for="(c, cIdx) in cols"
              :key="`${r}${c}`"
              class="cryo-well"
              :class="[
                `cryo-well--${getWellState(rIdx, cIdx)}`,
                { 'cryo-well--active': activeWell.row === r && activeWell.col === c }
              ]"
              @click="activeWell = { row: r, col: c }"
            >
              {{ r }}{{ c }}
            </div>
          </template>
        </div>
      </div>

      <div class="surface-card cryo-detail">
        <h3>选中孔位管路溯源 · {{ activeWell.row }}{{ activeWell.col }}</h3>
        <div class="well-kv">
          <div><span>样本条码</span><strong>BIO-LA-2025-{{ activeWell.row }}0{{ activeWell.col }}89</strong></div>
          <div><span>关联受试者</span><strong>{{ maskName('张建国') }} (LA-WZ-20190412)</strong></div>
          <div><span>来源矿区</span><strong>王庄煤矿 · 潞安总医院王庄分院采集点</strong></div>
          <div><span>冻存温度监控</span><strong style="color: var(--accent)">-80.4 ℃ (液氮双路备份正常)</strong></div>
          <div><span>剩余管容量</span><strong>450 μL / 500 μL (冻融 0 次)</strong></div>
          <div><span>伦理知情同意书</span><strong style="color: var(--accent-ink)">已签署电子归档 (EC-2019-08)</strong></div>
        </div>
      </div>
    </div>

    <!-- ==================== Tab 3: Miner Baseline Records ==================== -->
    <div v-else-if="activeTab === 'miners'" class="surface-card content-box">
      <div class="filter-bar">
        <div class="search-input-wrap">
          <Search :size="15" />
          <input
            v-model="keyword"
            placeholder="输入受试者编码、矿工姓名、矿区或工种过滤..."
          />
        </div>

        <el-select v-model="mineFilter" style="width: 175px" placeholder="所属矿区">
          <el-option label="全部 5 大煤矿" value="ALL" />
          <el-option v-for="m in MINING_AREAS" :key="m.id" :label="m.name" :value="m.name" />
        </el-select>

        <el-select v-model="riskFilter" style="width: 145px" placeholder="风险等级">
          <el-option label="全部风险等级" value="ALL" />
          <el-option label="高风险" value="高风险" />
          <el-option label="中风险" value="中风险" />
          <el-option label="低风险" value="低风险" />
        </el-select>

        <el-select v-model="minDust" style="width: 165px" placeholder="接尘工龄筛选">
          <el-option label="不限接尘工龄" :value="0" />
          <el-option label="接尘工龄 ≥ 10 年" :value="10" />
          <el-option label="接尘工龄 ≥ 15 年" :value="15" />
          <el-option label="接尘工龄 ≥ 20 年" :value="20" />
        </el-select>
      </div>

      <el-table :data="filteredMiners" stripe style="width: 100%">
        <el-table-column prop="subjectCode" label="受试者编码" width="155" />
        <el-table-column label="姓名" width="95">
          <template #default="{ row }">
            <strong>{{ maskName(row.name) }}</strong>
          </template>
        </el-table-column>
        <el-table-column prop="mineName" label="所属矿区" width="145" />
        <el-table-column prop="jobType" label="工种岗位" width="125" />
        <el-table-column label="接尘/总工龄" width="115">
          <template #default="{ row }">
            <span class="tabular-nums">{{ row.dustExposureYears }} / {{ row.serviceYears }} 年</span>
          </template>
        </el-table-column>
        <el-table-column label="肺功能 FEV1/FVC" width="140">
          <template #default="{ row }">
            <span
              class="tabular-nums"
              :style="{ color: row.fev1Fvc < 70 ? 'var(--danger)' : 'var(--accent-ink)', fontWeight: 700 }"
            >
              {{ row.fev1Fvc }}%
            </span>
          </template>
        </el-table-column>
        <el-table-column label="在库生物样本" min-width="200">
          <template #default="{ row }">
            <div class="tag-wrap">
              <span v-for="s in row.sampleTypes" :key="s" class="sample-chip">{{ s }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="riskLevel" label="风险分级" width="100">
          <template #default="{ row }">
            <el-tag
              :type="row.riskLevel === '高风险' ? 'danger' : row.riskLevel === '中风险' ? 'warning' : 'success'"
              effect="light"
            >
              {{ row.riskLevel }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="goAgingPortrait(row)">
              <Sparkles :size="14" style="margin-right: 4px" />
              衰老画像
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- ==================== Tab 4: Environmental Monitoring Ledger ==================== -->
    <div v-else class="surface-card content-box">
      <el-table :data="MINING_AREAS" stripe>
        <el-table-column prop="name" label="矿区名称" width="160" />
        <el-table-column label="在岗煤矿工人数" width="140">
          <template #default="{ row }">
            <b class="tabular-nums">{{ row.activeWorkers.toLocaleString() }} 人</b>
          </template>
        </el-table-column>
        <el-table-column prop="hospital" label="协作职防医院" width="190" />
        <el-table-column prop="envBatches" label="累计监测份数" width="130" />
        <el-table-column label="归档年份批次" min-width="190">
          <template #default="{ row }">
            <div class="tag-wrap">
              <span v-for="y in row.envYears" :key="y" class="sample-chip">20{{ y }}年</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="呼吸性粉尘均值" width="145">
          <template #default="{ row }">
            <span class="tabular-nums">{{ row.dustLevelAvg }} mg/m³</span>
          </template>
        </el-table-column>
        <el-table-column label="综合检测合格率" width="140">
          <template #default="{ row }">
            <strong :style="{ color: row.envPassRate >= 95 ? 'var(--accent-ink)' : 'var(--warn)' }">
              {{ row.envPassRate }}%
            </strong>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- Dialog: Add Sample -->
    <el-dialog v-model="sampleDialog" title="生物样本扫码登记入库" width="500px">
      <el-form label-width="115px">
        <el-form-item label="受试者编码">
          <el-input v-model="sampleForm.subjectCode" />
        </el-form-item>
        <el-form-item label="矿工姓名">
          <el-input v-model="sampleForm.minerName" />
        </el-form-item>
        <el-form-item label="所属矿区">
          <el-select v-model="sampleForm.mineName" style="width: 100%">
            <el-option v-for="m in MINING_AREAS" :key="m.id" :label="m.name" :value="m.name" />
          </el-select>
        </el-form-item>
        <el-form-item label="样本类型">
          <el-select v-model="sampleForm.sampleType" style="width: 100%">
            <el-option label="全血" value="全血" />
            <el-option label="血浆" value="血浆" />
            <el-option label="血清" value="血清" />
            <el-option label="DNA" value="DNA" />
            <el-option label="诱导痰" value="诱导痰" />
            <el-option label="尿液" value="尿液" />
          </el-select>
        </el-form-item>
        <el-form-item label="管装容量 (μL)">
          <el-input-number v-model="sampleForm.volumeUl" :min="50" :max="5000" :step="50" />
        </el-form-item>
        <el-form-item label="目标冻存架/盒">
          <el-input v-model="sampleForm.boxCode" />
        </el-form-item>
        <el-form-item label="孔位坐标">
          <el-input v-model="sampleForm.wellPos" placeholder="如 D6" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="sampleDialog = false">取消</el-button>
        <el-button type="primary" @click="addNewSample">确认扫码入库</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.subpage {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.page-top-bar {
  padding: 14px 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.tab-pills {
  display: flex;
  gap: 6px;
  background: var(--surface-2);
  padding: 4px;
  border-radius: 10px;
  flex-wrap: wrap;
}

.seg-btn {
  border: none;
  background: transparent;
  padding: 7px 14px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  color: var(--ink-3);
  cursor: pointer;
  transition: all 0.2s;
}

.seg-btn--active {
  background: var(--surface);
  color: var(--ink);
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06);
}

.action-group {
  display: flex;
  gap: 10px;
}

.content-box {
  padding: 18px;
}

.filter-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 16px;
  align-items: center;
}

.search-input-wrap {
  flex: 1;
  min-width: 240px;
  height: 32px;
  border: 1px solid var(--line);
  background: var(--surface);
  border-radius: 10px;
  padding: 0 10px;
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--ink-4);
}

.search-input-wrap input {
  border: none;
  outline: none;
  background: transparent;
  width: 100%;
  font-size: 13px;
  color: var(--ink);
}

.tag-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.sample-chip {
  font-size: 11.5px;
  background: var(--accent-soft);
  color: var(--accent-ink);
  padding: 2px 8px;
  border-radius: 999px;
  font-weight: 500;
}

.pos-link {
  color: var(--ink-2);
  cursor: pointer;
  text-decoration: underline dotted;
}
.pos-link:hover {
  color: var(--accent);
}

/* Cryo-box */
.biobank-layout {
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 16px;
}

.cryo-card,
.cryo-detail {
  padding: 20px;
}

.cryo-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 18px;
  flex-wrap: wrap;
  gap: 10px;
}

.cryo-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 700;
  font-size: 15px;
}

.cryo-legend {
  display: flex;
  gap: 14px;
  font-size: 12px;
  color: var(--ink-3);
}

.dot {
  display: inline-block;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  margin-right: 5px;
}
.dot--blood { background: #ef4444; }
.dot--plasma { background: #f59e0b; }
.dot--dna { background: #3b82f6; }
.dot--empty { background: var(--line-strong); }

.cryo-grid {
  display: grid;
  grid-template-columns: repeat(9, 1fr);
  gap: 8px;
}

.cryo-well {
  height: 42px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border: 2px solid transparent;
  transition: transform 0.15s ease;
}

.cryo-well:hover {
  transform: scale(1.06);
}

.cryo-well--blood { background: rgba(239, 68, 68, 0.16); color: #ef4444; }
.cryo-well--plasma { background: rgba(245, 158, 11, 0.16); color: #d97706; }
.cryo-well--dna { background: rgba(59, 130, 246, 0.16); color: #3b82f6; }
.cryo-well--empty { background: var(--surface-2); color: var(--ink-4); }

.cryo-well--active {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-soft);
}

.cryo-detail h3 {
  font-size: 15px;
  margin-bottom: 16px;
}

.well-kv {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.well-kv div {
  padding: 10px 12px;
  background: var(--surface-2);
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.well-kv span {
  font-size: 11.5px;
  color: var(--ink-3);
}

.well-kv strong {
  font-size: 13.5px;
  color: var(--ink);
}

@media (max-width: 900px) {
  .biobank-layout {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .page-top-bar,
  .content-box,
  .cryo-card,
  .cryo-detail {
    padding: 14px;
  }
  .tab-pills {
    width: 100%;
    overflow-x: auto;
    flex-wrap: nowrap;
  }
  .seg-btn {
    white-space: nowrap;
    padding: 6px 10px;
    font-size: 12px;
  }
  .action-group {
    width: 100%;
  }
  .action-group .el-button {
    flex: 1;
  }
  .search-input-wrap {
    min-width: 100%;
  }
  .cryo-grid {
    gap: 4px;
  }
  .cryo-well {
    height: 34px;
    font-size: 10.5px;
    border-radius: 7px;
  }
}
</style>
