<script setup lang="ts">
import { ref, computed, inject, type Ref } from 'vue'
import {
  MINING_AREAS,
  minerStore,
  bioSampleStore,
  questionnaireStore,
  dataConnectorStore,
  ingestionLogStore
} from '@/mock/data'
import {
  DatabaseZap,
  Filter,
  UploadCloud,
  RefreshCw,
  Download,
  FileSpreadsheet,
  FileJson,
  CheckCircle2
} from 'lucide-vue-next'
import { ElMessage } from 'element-plus'

const privacyMasked = inject<Ref<boolean>>('privacyMasked', ref(false))
const activeMode = ref<'ingest' | 'extract'>('ingest')

function maskName(name: string) {
  if (!privacyMasked.value) return name
  return name[0] + '*' + (name.length > 2 ? name.slice(-1) : '')
}

// ==================== 1. 数据接入 (Data Ingestion) ====================
const importTarget = ref<'生物样本库' | '煤矿工人档案' | '流调问卷'>('生物样本库')
const previewRows = ref<any[]>([])
const uploadedFileName = ref('')
const syncingId = ref('')

function syncConnector(id: string) {
  syncingId.value = id
  setTimeout(() => {
    const conn = dataConnectorStore.value.find((c) => c.id === id)
    if (conn) {
      const added = 8 + Math.floor(Math.random() * 25)
      conn.todayCount += added
      conn.totalSynced += added
      const now = new Date()
      const pad = (n: number) => String(n).padStart(2, '0')
      conn.lastSyncTime = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
      ElMessage.success(`${conn.name} 同步成功，新增接入 ${added} 条记录`)
    }
    syncingId.value = ''
  }, 500)
}

function loadDemoBatch() {
  if (importTarget.value === '生物样本库') {
    uploadedFileName.value = '潞安总医院王庄分院采集点_新入库生物样本批次_20251202.csv'
    previewRows.value = [
      {
        barcode: `BIO-LA-2025-N${Math.floor(1000 + Math.random() * 8999)}`,
        subjectCode: 'LA-WZ-20251201',
        minerName: '韩振东',
        mineName: '王庄煤矿',
        sampleType: '全血',
        volumeUl: 500,
        freezerName: 'B1-超低温冰箱01 (-80℃)',
        boxCode: '架A-盒10',
        wellPos: 'B6',
        valid: '校验通过'
      },
      {
        barcode: `BIO-LA-2025-N${Math.floor(1000 + Math.random() * 8999)}`,
        subjectCode: 'LA-ZC-20251202',
        minerName: '郭永强',
        mineName: '漳村煤矿',
        sampleType: 'DNA',
        volumeUl: 200,
        freezerName: 'B1-超低温冰箱02 (-80℃)',
        boxCode: '架B-盒06',
        wellPos: 'D2',
        valid: '校验通过'
      },
      {
        barcode: `BIO-LA-2025-N${Math.floor(1000 + Math.random() * 8999)}`,
        subjectCode: 'LA-CC-20251203',
        minerName: '宋卫华',
        mineName: '常村煤矿',
        sampleType: '血浆',
        volumeUl: 500,
        freezerName: 'B1-超低温冰箱02 (-80℃)',
        boxCode: '架C-盒04',
        wellPos: 'E8',
        valid: '校验通过'
      }
    ]
  } else if (importTarget.value === '煤矿工人档案') {
    uploadedFileName.value = '余吾煤矿_新入组煤矿工人基线体检表.csv'
    previewRows.value = [
      {
        subjectCode: `LA-YW-2025${Math.floor(100 + Math.random() * 899)}`,
        minerName: '武建军',
        mineName: '余吾煤业（余吾煤矿）',
        jobType: '掘进支护工',
        age: 44,
        dustExposureYears: 16,
        fev1Fvc: 71.2,
        riskLevel: '中风险',
        valid: '校验通过'
      },
      {
        subjectCode: `LA-WY-2025${Math.floor(100 + Math.random() * 899)}`,
        minerName: '秦海生',
        mineName: '五阳煤矿',
        jobType: '采煤机司机',
        age: 49,
        dustExposureYears: 20,
        fev1Fvc: 67.5,
        riskLevel: '高风险',
        valid: '校验通过'
      }
    ]
  } else {
    uploadedFileName.value = '王庄煤矿工会_电子流调问卷离线采集包.json'
    previewRows.value = [
      {
        qCode: `QN-2025-9${Math.floor(100 + Math.random() * 899)}`,
        subjectCode: 'LA-WZ-20250819',
        minerName: '贾文龙',
        mineName: '王庄煤矿',
        jobType: '综采工',
        smokingStatus: '当前吸烟',
        dyspneaMmrc: 1,
        valid: '校验通过'
      }
    ]
  }
  ElMessage.info(`已解析《${uploadedFileName.value}》，共 ${previewRows.value.length} 条待入库记录`)
}

function handleFileSelect(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  uploadedFileName.value = file.name
  const reader = new FileReader()
  reader.onload = () => {
    try {
      const text = String(reader.result || '').trim()
      if (file.name.endsWith('.json')) {
        const parsed = JSON.parse(text)
        previewRows.value = (Array.isArray(parsed) ? parsed : [parsed]).slice(0, 20)
      } else {
        const lines = text.split(/\r?\n/).filter(Boolean)
        const headers = lines[0].split(',').map((h) => h.trim())
        previewRows.value = lines.slice(1, 21).map((line) => {
          const vals = line.split(',').map((v) => v.trim())
          const obj: Record<string, any> = {}
          headers.forEach((h, i) => (obj[h] = vals[i] ?? ''))
          obj.valid = '校验通过'
          return obj
        })
      }
      ElMessage.success(`成功解析本地文件 ${file.name}（${previewRows.value.length} 条记录）`)
    } catch {
      ElMessage.warning('文件格式未能自动映射，已为你载入标准结构示例供预览')
      loadDemoBatch()
    }
  }
  reader.readAsText(file)
}

function confirmImport() {
  if (!previewRows.value.length) {
    ElMessage.warning('请先上传文件或点击“载入示例批次数据包”')
    return
  }
  const count = previewRows.value.length
  const today = '2025-12-02'

  if (importTarget.value === '生物样本库') {
    previewRows.value.forEach((r, idx) => {
      bioSampleStore.value.unshift({
        id: `BS-NEW-${Date.now()}-${idx}`,
        barcode: r.barcode || `BIO-LA-2025-${Date.now() + idx}`,
        subjectCode: r.subjectCode || 'LA-WZ-20259901',
        minerName: r.minerName || '新入库矿工',
        mineName: r.mineName || '王庄煤矿',
        sampleType: r.sampleType || '全血',
        volumeUl: Number(r.volumeUl) || 500,
        remainUl: Number(r.volumeUl) || 500,
        freezerName: r.freezerName || 'B1-超低温冰箱01 (-80℃)',
        boxCode: r.boxCode || '架A-盒10',
        wellPos: r.wellPos || 'A1',
        collectedDate: today,
        freezeThawCount: 0,
        qualityGrade: 'A级合格',
        status: '在库'
      })
    })
  } else if (importTarget.value === '煤矿工人档案') {
    previewRows.value.forEach((r, idx) => {
      minerStore.value.unshift({
        id: `M-NEW-${Date.now()}-${idx}`,
        subjectCode: r.subjectCode || `LA-NEW-${Date.now()}`,
        name: r.minerName || '新入组矿工',
        gender: '男',
        age: Number(r.age) || 43,
        bioAge: (Number(r.age) || 43) + 2.4,
        lungAge: (Number(r.age) || 43) + 4.0,
        mineName: r.mineName || '王庄煤矿',
        jobType: r.jobType || '综采工',
        serviceYears: (Number(r.dustExposureYears) || 12) + 2,
        dustExposureYears: Number(r.dustExposureYears) || 12,
        smokingStatus: '从不吸烟',
        sampleTypes: ['全血', '血浆'],
        freezerPos: 'B1-冰箱01-架A-盒10-A1',
        fev1Fvc: Number(r.fev1Fvc) || 73.5,
        spO2: 97,
        riskLevel: r.riskLevel || '中风险',
        riskScore: r.riskLevel === '高风险' ? 80 : 56,
        lastExamDate: today,
        followUpStatus: '待随访',
        organScores: { respiratory: 70, cardiovascular: 78, metabolic: 76, hepatorenal: 84, immune: 75, musculoskeletal: 76 },
        historyTrend: [{ year: '2025', bioAgeGap: 2.4, fev1Pct: Number(r.fev1Fvc) || 73.5, riskScore: 56 }]
      })
    })
  } else {
    previewRows.value.forEach((r, idx) => {
      questionnaireStore.value.unshift({
        id: `Q-NEW-${Date.now()}-${idx}`,
        qCode: r.qCode || `QN-2025-${Date.now()}`,
        subjectCode: r.subjectCode || 'LA-WZ-20250819',
        minerName: r.minerName || '贾文龙',
        mineName: r.mineName || '王庄煤矿',
        jobType: r.jobType || '综采工',
        dustYears: 11,
        smokingStatus: r.smokingStatus || '当前吸烟',
        packYears: 10,
        maskCompliance: '全程规范佩戴',
        coughSymptom: '偶发干咳',
        dyspneaMmrc: 1,
        sleepHours: 6.8,
        symptomScore: 42,
        completeness: 100,
        qcStatus: '待复核',
        qcIssue: '新接入批次待确认',
        filledAt: '2025-12-02 19:55'
      })
    })
  }

  ingestionLogStore.value.unshift({
    id: `LOG-${Date.now()}`,
    batchNo: `IMP-20251202-${ingestionLogStore.value.length + 1}`,
    sourceName: uploadedFileName.value,
    targetModule: importTarget.value,
    rowsParsed: count,
    rowsImported: count,
    rowsRejected: 0,
    operator: '雷立健',
    importedAt: '2025-12-02 19:56',
    status: '入库成功'
  })

  previewRows.value = []
  uploadedFileName.value = ''
  ElMessage.success(`成功接入并写入 ${count} 条【${importTarget.value}】数据，现可在各模块实时检索与提取！`)
}

// ==================== 2. 数据筛选与提取 (Data Extraction) ====================
const extractDataset = ref<'miners' | 'samples' | 'questionnaires'>('miners')
const selectedMines = ref<string[]>([])
const extractRisk = ref('ALL')
const extractSampleType = ref('ALL')
const minDustYears = ref(0)

const minerFieldOptions = [
  { key: 'subjectCode', label: '受试者编码' },
  { key: 'name', label: '矿工姓名' },
  { key: 'mineName', label: '所属矿区' },
  { key: 'jobType', label: '工种岗位' },
  { key: 'age', label: '实际年龄' },
  { key: 'bioAge', label: '生物学年龄' },
  { key: 'dustExposureYears', label: '接尘工龄(年)' },
  { key: 'fev1Fvc', label: '肺功能FEV1/FVC(%)' },
  { key: 'riskLevel', label: '风险分级' },
  { key: 'freezerPos', label: '样本冻存位置' }
]
const selectedMinerFields = ref<string[]>([
  'subjectCode',
  'name',
  'mineName',
  'jobType',
  'dustExposureYears',
  'fev1Fvc',
  'riskLevel',
  'freezerPos'
])

const extractedRows = computed(() => {
  if (extractDataset.value === 'miners') {
    return minerStore.value
      .filter((m) => {
        const okMine = !selectedMines.value.length || selectedMines.value.includes(m.mineName)
        const okRisk = extractRisk.value === 'ALL' || m.riskLevel === extractRisk.value
        const okDust = m.dustExposureYears >= minDustYears.value
        return okMine && okRisk && okDust
      })
      .map((m) => ({
        ...m,
        name: maskName(m.name)
      }))
  }
  if (extractDataset.value === 'samples') {
    return bioSampleStore.value
      .filter((s) => {
        const okMine = !selectedMines.value.length || selectedMines.value.includes(s.mineName)
        const okType = extractSampleType.value === 'ALL' || s.sampleType === extractSampleType.value
        return okMine && okType
      })
      .map((s) => ({
        ...s,
        minerName: maskName(s.minerName)
      }))
  }
  return questionnaireStore.value
    .filter((q) => !selectedMines.value.length || selectedMines.value.includes(q.mineName))
    .map((q) => ({
      ...q,
      minerName: maskName(q.minerName)
    }))
})

function downloadFile(format: 'csv' | 'json') {
  const rows = extractedRows.value
  if (!rows.length) {
    ElMessage.warning('当前筛选条件下没有可提取的数据')
    return
  }
  let content = ''
  let mime = ''
  let ext = format

  if (format === 'json') {
    content = JSON.stringify(rows, null, 2)
    mime = 'application/json;charset=utf-8'
  } else {
    const keys =
      extractDataset.value === 'miners'
        ? selectedMinerFields.value
        : Object.keys(rows[0]).filter((k) => k !== 'id')
    const headerLine = keys.join(',')
    const bodyLines = rows.map((r: any) =>
      keys.map((k) => `"${String(r[k] ?? '').replace(/"/g, '""')}"`).join(',')
    )
    content = '\uFEFF' + [headerLine, ...bodyLines].join('\r\n')
    mime = 'text/csv;charset=utf-8'
  }

  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `潞安煤矿队列数据提取_${extractDataset.value}_${Date.now()}.${ext}`
  a.click()
  URL.revokeObjectURL(url)
  ElMessage.success(`已成功提取并下载 ${rows.length} 条记录（.${ext.toUpperCase()}）`)
}
</script>

<template>
  <div class="hub-page">
    <!-- Top Mode Switcher -->
    <div class="surface-card top-switch-bar">
      <div class="mode-tabs">
        <button
          class="mode-btn"
          :class="{ active: activeMode === 'ingest' }"
          @click="activeMode = 'ingest'"
        >
          <DatabaseZap :size="16" />
          <span>多源数据接入中心</span>
        </button>
        <button
          class="mode-btn"
          :class="{ active: activeMode === 'extract' }"
          @click="activeMode = 'extract'"
        >
          <Filter :size="16" />
          <span>科研数据筛选与提取</span>
        </button>
      </div>
      <div class="hub-summary">
        已连通 <b>9</b> 大矿区医院与工会节点 · 支持 CSV / Excel / JSON / HL7 接口接入与按需提取
      </div>
    </div>

    <!-- ==================== MODE 1: DATA INGESTION ==================== -->
    <template v-if="activeMode === 'ingest'">
      <div class="conn-grid">
        <div v-for="c in dataConnectorStore" :key="c.id" class="surface-card conn-card">
          <div class="conn-top">
            <span class="conn-status">{{ c.status }}</span>
            <span class="conn-proto">{{ c.protocol }}</span>
          </div>
          <h4 class="conn-name">{{ c.name }}</h4>
          <p class="conn-org">{{ c.sourceOrg }}</p>
          <p class="conn-dtype">{{ c.dataType }}</p>
          <div class="conn-stats">
            <div>
              <small>今日接入</small>
              <b class="tabular-nums">+{{ c.todayCount }}</b>
            </div>
            <div>
              <small>累计归集</small>
              <b class="tabular-nums">{{ c.totalSynced.toLocaleString() }}</b>
            </div>
          </div>
          <div class="conn-foot">
            <span class="sync-time">最近同步 {{ c.lastSyncTime.slice(11) }}</span>
            <el-button
              size="small"
              :loading="syncingId === c.id"
              @click="syncConnector(c.id)"
            >
              <RefreshCw :size="13" style="margin-right: 4px" />
              立即同步
            </el-button>
          </div>
        </div>
      </div>

      <!-- Batch Upload & Mapping Wizard -->
      <div class="ingest-main-grid">
        <div class="surface-card upload-box">
          <div class="sec-head">
            <h3>批量文件接入向导（支持本地 CSV / JSON 解析入库）</h3>
            <el-radio-group v-model="importTarget" size="small" @change="previewRows = []">
              <el-radio-button value="生物样本库">生物样本库</el-radio-button>
              <el-radio-button value="煤矿工人档案">煤矿工人档案</el-radio-button>
              <el-radio-button value="流调问卷">流调问卷</el-radio-button>
            </el-radio-group>
          </div>

          <div class="dropzone">
            <UploadCloud :size="30" class="drop-icon" />
            <div class="drop-title">
              拖拽 CSV / JSON 数据文件到此处，或点击选择本地文件接入【{{ importTarget }}】
            </div>
            <div class="drop-actions">
              <label class="file-pick-btn">
                选择本地文件
                <input type="file" accept=".csv,.json" hidden @change="handleFileSelect" />
              </label>
              <el-button @click="loadDemoBatch">一键载入示例批次数据包</el-button>
            </div>
            <div v-if="uploadedFileName" class="picked-file">
              <CheckCircle2 :size="14" /> 当前待入库文件：<b>{{ uploadedFileName }}</b>（共
              {{ previewRows.length }} 条）
            </div>
          </div>

          <div v-if="previewRows.length" class="preview-area">
            <div class="preview-head">
              <span>字段映射与入库前质控预览</span>
              <el-button type="primary" @click="confirmImport">
                确认接入并写入平台库（{{ previewRows.length }} 条）
              </el-button>
            </div>
            <el-table :data="previewRows" size="small" max-height="220">
              <el-table-column
                v-for="col in Object.keys(previewRows[0])"
                :key="col"
                :prop="col"
                :label="col"
              />
            </el-table>
          </div>
        </div>

        <div class="surface-card log-box">
          <h3>最近数据接入流水</h3>
          <div class="log-list">
            <div v-for="l in ingestionLogStore" :key="l.id" class="log-item">
              <div class="log-top">
                <b>{{ l.sourceName }}</b>
                <el-tag :type="l.status === '入库成功' ? 'success' : 'warning'" size="small">
                  {{ l.status }}
                </el-tag>
              </div>
              <div class="log-meta">
                模块：{{ l.targetModule }} · 入库 <b>{{ l.rowsImported }}</b>/{{ l.rowsParsed }} 条 ·
                {{ l.importedAt }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>

    <!-- ==================== MODE 2: DATA EXTRACTION ==================== -->
    <template v-else>
      <div class="surface-card extract-filter-card">
        <div class="filter-grid">
          <div class="f-item">
            <label>1. 选择提取目标数据集</label>
            <el-select v-model="extractDataset" style="width: 100%">
              <el-option label="煤矿工人基线与体检宽表" value="miners" />
              <el-option label="生物样本库冻存明细表" value="samples" />
              <el-option label="职业健康流调问卷数据表" value="questionnaires" />
            </el-select>
          </div>

          <div class="f-item">
            <label>2. 限定矿区范围（可多选）</label>
            <el-select
              v-model="selectedMines"
              multiple
              collapse-tags
              placeholder="默认全部 5 大煤矿"
              style="width: 100%"
            >
              <el-option v-for="m in MINING_AREAS" :key="m.id" :label="m.name" :value="m.name" />
            </el-select>
          </div>

          <div v-if="extractDataset === 'miners'" class="f-item">
            <label>3. 职业病风险分级筛选</label>
            <el-select v-model="extractRisk" style="width: 100%">
              <el-option label="全部风险等级" value="ALL" />
              <el-option label="仅高风险矿工" value="高风险" />
              <el-option label="仅中风险矿工" value="中风险" />
              <el-option label="仅低风险矿工" value="低风险" />
            </el-select>
          </div>

          <div v-if="extractDataset === 'miners'" class="f-item">
            <label>4. 最低井下接尘工龄：≥ {{ minDustYears }} 年</label>
            <el-slider v-model="minDustYears" :min="0" :max="25" />
          </div>

          <div v-if="extractDataset === 'samples'" class="f-item">
            <label>3. 样本类型筛选</label>
            <el-select v-model="extractSampleType" style="width: 100%">
              <el-option label="全部样本类型" value="ALL" />
              <el-option label="全血" value="全血" />
              <el-option label="血浆" value="血浆" />
              <el-option label="血清" value="血清" />
              <el-option label="DNA" value="DNA" />
              <el-option label="诱导痰" value="诱导痰" />
              <el-option label="尿液" value="尿液" />
            </el-select>
          </div>
        </div>

        <div v-if="extractDataset === 'miners'" class="field-picker">
          <span class="fp-label">勾选需要提取导出的字段列：</span>
          <el-checkbox-group v-model="selectedMinerFields">
            <el-checkbox v-for="f in minerFieldOptions" :key="f.key" :value="f.key">
              {{ f.label }}
            </el-checkbox>
          </el-checkbox-group>
        </div>
      </div>

      <div class="surface-card extract-result-card">
        <div class="result-bar">
          <div>
            <h3>数据提取实时预览</h3>
            <span class="sub-hint">
              共匹配 <b>{{ extractedRows.length }}</b> 条符合条件的记录（受右上角“实名/脱敏”模式自动管控）
            </span>
          </div>
          <div class="dl-btns">
            <el-button @click="downloadFile('json')">
              <FileJson :size="15" style="margin-right: 6px" />
              提取 JSON
            </el-button>
            <el-button type="primary" @click="downloadFile('csv')">
              <FileSpreadsheet :size="15" style="margin-right: 6px" />
              提取导出 Excel / CSV
            </el-button>
          </div>
        </div>

        <el-table v-if="extractDataset === 'miners'" :data="extractedRows" stripe>
          <el-table-column
            v-for="f in minerFieldOptions.filter((o) => selectedMinerFields.includes(o.key))"
            :key="f.key"
            :prop="f.key"
            :label="f.label"
            min-width="130"
          />
        </el-table>

        <el-table v-else-if="extractDataset === 'samples'" :data="extractedRows" stripe>
          <el-table-column prop="barcode" label="样本条码" width="180" />
          <el-table-column prop="subjectCode" label="受试者编码" width="150" />
          <el-table-column prop="minerName" label="矿工姓名" width="100" />
          <el-table-column prop="mineName" label="所属矿区" width="140" />
          <el-table-column prop="sampleType" label="样本类型" width="100" />
          <el-table-column prop="remainUl" label="剩余量(μL)" width="110" />
          <el-table-column prop="freezerName" label="冻存冰箱" min-width="190" />
          <el-table-column prop="wellPos" label="孔位" width="80" />
          <el-table-column prop="status" label="状态" width="90" />
        </el-table>

        <el-table v-else :data="extractedRows" stripe>
          <el-table-column prop="qCode" label="问卷编号" width="150" />
          <el-table-column prop="subjectCode" label="受试者编码" width="150" />
          <el-table-column prop="minerName" label="姓名" width="100" />
          <el-table-column prop="mineName" label="所属矿区" width="140" />
          <el-table-column prop="smokingStatus" label="吸烟状况" width="110" />
          <el-table-column prop="coughSymptom" label="咳嗽症状" width="110" />
          <el-table-column prop="dyspneaMmrc" label="mMRC分级" width="100" />
          <el-table-column prop="symptomScore" label="症状评分" width="100" />
          <el-table-column prop="qcStatus" label="质控状态" width="110" />
        </el-table>
      </div>
    </template>
  </div>
</template>

<style scoped>
.hub-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.top-switch-bar {
  padding: 14px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.mode-tabs {
  display: flex;
  gap: 6px;
  padding: 4px;
  border-radius: 12px;
  background: var(--surface-2);
  border: 1px solid var(--line);
}

.mode-btn {
  border: none;
  background: transparent;
  color: var(--ink-3);
  padding: 8px 16px;
  border-radius: 9px;
  font-size: 13px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  cursor: pointer;
  transition: all 0.18s;
}

.mode-btn.active {
  background: var(--surface);
  color: var(--ink);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.hub-summary {
  font-size: 12.5px;
  color: var(--ink-3);
}

/* Connectors */
.conn-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}

.conn-card {
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.conn-top {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
}

.conn-status {
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent-ink);
  font-weight: 600;
}

.conn-proto {
  color: var(--ink-4);
}

.conn-name {
  font-size: 14.5px;
  font-weight: 700;
  color: var(--ink);
}

.conn-org,
.conn-dtype {
  font-size: 12px;
  color: var(--ink-3);
}

.conn-stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin: 4px 0;
}

.conn-stats div {
  background: var(--surface-2);
  padding: 8px 10px;
  border-radius: 10px;
}

.conn-stats small {
  display: block;
  font-size: 11px;
  color: var(--ink-3);
}

.conn-stats b {
  font-size: 17px;
  font-weight: 700;
  color: var(--ink);
}

.conn-foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: auto;
  padding-top: 6px;
}

.sync-time {
  font-size: 11px;
  color: var(--ink-4);
}

/* Upload & Logs */
.ingest-main-grid {
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: 16px;
}

.upload-box,
.log-box,
.extract-filter-card,
.extract-result-card {
  padding: 20px;
}

.sec-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
  flex-wrap: wrap;
  gap: 10px;
}

h3 {
  font-size: 15px;
  font-weight: 700;
}

.dropzone {
  border: 1.5px dashed var(--line-strong);
  border-radius: 14px;
  padding: 26px 20px;
  text-align: center;
  background: var(--surface-2);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.drop-icon {
  color: var(--accent);
}

.drop-title {
  font-size: 13.5px;
  color: var(--ink-2);
  font-weight: 500;
}

.drop-actions {
  display: flex;
  gap: 10px;
  align-items: center;
}

.file-pick-btn {
  height: 32px;
  padding: 0 14px;
  border-radius: 10px;
  background: var(--btn-bg);
  color: var(--btn-ink);
  font-size: 13px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  cursor: pointer;
}

.picked-file {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  color: var(--accent-ink);
}

.preview-area {
  margin-top: 16px;
}

.preview-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  font-size: 13px;
  font-weight: 600;
}

.log-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 14px;
}

.log-item {
  padding: 12px;
  border-radius: 12px;
  background: var(--surface-2);
  border: 1px solid var(--line);
}

.log-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
}

.log-meta {
  margin-top: 5px;
  font-size: 12px;
  color: var(--ink-3);
}

/* Extraction */
.filter-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.f-item label {
  display: block;
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-2);
  margin-bottom: 6px;
}

.field-picker {
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px dashed var(--line);
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.fp-label {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink-2);
}

.result-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
}

.sub-hint {
  font-size: 12px;
  color: var(--ink-3);
}

.dl-btns {
  display: flex;
  gap: 10px;
}

@media (max-width: 900px) {
  .conn-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .ingest-main-grid {
    grid-template-columns: 1fr;
  }
  .filter-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .conn-grid,
  .filter-grid {
    grid-template-columns: 1fr;
  }
  .top-switch-bar,
  .upload-box,
  .log-box,
  .extract-filter-card,
  .extract-result-card {
    padding: 14px;
  }
  .mode-tabs {
    width: 100%;
  }
  .mode-btn {
    flex: 1;
    justify-content: center;
    padding: 7px 10px;
    font-size: 12px;
  }
  .drop-actions,
  .preview-head,
  .result-bar {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }
  .dl-btns {
    width: 100%;
  }
  .dl-btns .el-button {
    flex: 1;
  }
}
</style>
