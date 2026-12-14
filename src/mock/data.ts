export interface MiningArea {
  id: string
  cohort: 'luan' | 'laojunying'
  cohortLabel: string
  name: string
  shortName: string
  district: string
  summary: string
  coords: [number, number] // [lng, lat]
  hospital: string
  custodian: string
  bioSamples: number
  examReports: number
  questionnaires: number
  envBatches: number
  envYears: string[]
  envPassRate: number
  activeWorkers: number
  highRiskCount: number
  dustLevelAvg: number // mg/m³
  color: string
  establishedYear: number
}

export const MINING_AREAS: MiningArea[] = [
  {
    id: 'wangzhuang',
    cohort: 'luan',
    cohortLabel: '潞安煤矿队列',
    name: '王庄煤矿',
    shortName: '王庄煤矿',
    district: '长治襄垣',
    summary: '贫煤，大型主力矿井',
    coords: [113.065, 36.465],
    hospital: '潞安总医院王庄分院',
    custodian: '王庄煤矿工会健康中心',
    bioSamples: 5420,
    examReports: 46820,
    questionnaires: 6150,
    envBatches: 10,
    envYears: ['20', '21', '22', '23', '24'],
    envPassRate: 97.2,
    activeWorkers: 6820,
    highRiskCount: 168,
    dustLevelAvg: 1.62,
    color: '#2563EB',
    establishedYear: 2018
  },
  {
    id: 'zhangcun',
    cohort: 'luan',
    cohortLabel: '潞安煤矿队列',
    name: '漳村煤矿',
    shortName: '漳村煤矿',
    district: '长治潞州',
    summary: '贫煤',
    coords: [113.115, 36.268],
    hospital: '潞安总医院漳村分院',
    custodian: '漳村煤矿工会',
    bioSamples: 4380,
    examReports: 38450,
    questionnaires: 5120,
    envBatches: 8,
    envYears: ['20', '21', '22', '23', '24'],
    envPassRate: 96.4,
    activeWorkers: 5640,
    highRiskCount: 134,
    dustLevelAvg: 1.78,
    color: '#10B981',
    establishedYear: 2018
  },
  {
    id: 'changcun',
    cohort: 'luan',
    cohortLabel: '潞安煤矿队列',
    name: '常村煤矿',
    shortName: '常村煤矿',
    district: '长治屯留',
    summary: '贫煤，大型智能化矿井',
    coords: [112.935, 36.342],
    hospital: '常村煤矿职工医院',
    custodian: '常村煤矿工会劳保部',
    bioSamples: 4960,
    examReports: 42680,
    questionnaires: 5740,
    envBatches: 9,
    envYears: ['20', '21', '22', '23', '24'],
    envPassRate: 98.1,
    activeWorkers: 6280,
    highRiskCount: 122,
    dustLevelAvg: 1.48,
    color: '#F59E0B',
    establishedYear: 2019
  },
  {
    id: 'wuyang',
    cohort: 'luan',
    cohortLabel: '潞安煤矿队列',
    name: '五阳煤矿',
    shortName: '五阳煤矿',
    district: '长治襄垣',
    summary: '贫瘦煤',
    coords: [112.965, 36.595],
    hospital: '五阳煤矿职工医院',
    custodian: '五阳煤矿工会健康站',
    bioSamples: 3840,
    examReports: 34910,
    questionnaires: 4680,
    envBatches: 8,
    envYears: ['20', '21', '22', '23', '24'],
    envPassRate: 95.8,
    activeWorkers: 5190,
    highRiskCount: 119,
    dustLevelAvg: 1.86,
    color: '#8B5CF6',
    establishedYear: 2019
  },
  {
    id: 'yuwu',
    cohort: 'luan',
    cohortLabel: '潞安煤矿队列',
    name: '余吾煤业（余吾煤矿）',
    shortName: '余吾煤矿',
    district: '长治屯留',
    summary: '大型高瓦斯矿井',
    coords: [112.738, 36.385],
    hospital: '余吾煤业职工医院',
    custodian: '余吾煤业工会',
    bioSamples: 4720,
    examReports: 38949,
    questionnaires: 5490,
    envBatches: 9,
    envYears: ['20', '21', '22', '23', '24'],
    envPassRate: 94.6,
    activeWorkers: 6450,
    highRiskCount: 176,
    dustLevelAvg: 2.05,
    color: '#EC4899',
    establishedYear: 2019
  }
]

export const LAOJUNYING_SITES: MiningArea[] = [
  {
    id: 'laojunying',
    cohort: 'laojunying',
    cohortLabel: '老军营社区队列',
    name: '老军营社区',
    shortName: '老军营社区',
    district: '太原市迎泽区老军营街道',
    summary: '城市自然人群队列 · 年度随访',
    coords: [112.552, 37.848],
    hospital: '山西医科大学第一医院 / 老军营社区卫生服务中心',
    custodian: '老军营街道社区健康管理中心',
    bioSamples: 2980,
    examReports: 14820,
    questionnaires: 3210,
    envBatches: 5,
    envYears: ['20', '21', '22', '23', '24'],
    envPassRate: 98.6,
    activeWorkers: 3260,
    highRiskCount: 196,
    dustLevelAvg: 0.04,
    color: '#0D9488',
    establishedYear: 2020
  }
]

export const ALL_COHORT_SITES: MiningArea[] = [...MINING_AREAS, ...LAOJUNYING_SITES]

export function getSitesByCohort(mode: 'both' | 'luan' | 'laojunying'): MiningArea[] {
  if (mode === 'luan') return MINING_AREAS
  if (mode === 'laojunying') return LAOJUNYING_SITES
  return ALL_COHORT_SITES
}

export const COHORT_SUMMARY_LIST = [
  {
    key: 'luan' as const,
    name: '潞安煤矿队列',
    type: '职业人群队列',
    tagClass: 'blue',
    region: '山西长治 · 5大核心矿井',
    enrolled: 30380,
    followUpWaves: '2020–2024 连续随访',
    retentionRate: '94.2%',
    keyIndicators: [
      { label: '体检总人次', val: '201,809' },
      { label: '生物样本', val: '23,320' },
      { label: '血压异常率', val: '31.29%' },
      { label: '肥胖检出率', val: '27.69%' }
    ]
  },
  {
    key: 'laojunying' as const,
    name: '老军营社区队列',
    type: '社区人群队列',
    tagClass: 'teal',
    region: '山西太原 · 迎泽区老军营',
    enrolled: 3260,
    followUpWaves: '2020–2024 连续随访',
    retentionRate: '92.8%',
    keyIndicators: [
      { label: '体检总人次', val: '14,820' },
      { label: '生物样本', val: '2,980' },
      { label: '血压异常率', val: '23.80%' },
      { label: '肥胖检出率', val: '16.40%' }
    ]
  }
]

export const YEARLY_COHORT_MULTIPLIER: Record<string, number> = {
  ALL: 1,
  '2024': 0.215,
  '2023': 0.191,
  '2022': 0.210,
  '2021': 0.222,
  '2020': 0.162
}

export interface MinerRecord {
  id: string
  subjectCode: string
  name: string
  gender: '男' | '女'
  age: number
  bioAge: number
  lungAge: number
  mineName: string
  jobType: string
  serviceYears: number
  dustExposureYears: number
  smokingStatus: '从不吸烟' | '已戒烟' | '当前吸烟'
  sampleTypes: string[]
  freezerPos: string
  fev1Fvc: number // %
  spO2: number
  riskLevel: '低风险' | '中风险' | '高风险'
  riskScore: number
  lastExamDate: string
  followUpStatus: '已完成' | '待随访' | '干预中'
  organScores: {
    respiratory: number // 0-100 higher = healthier / younger vitality
    cardiovascular: number
    metabolic: number
    hepatorenal: number
    immune: number
    musculoskeletal: number
  }
  historyTrend: {
    year: string
    bioAgeGap: number
    fev1Pct: number
    riskScore: number
  }[]
}

export const MINER_RECORDS: MinerRecord[] = [
  {
    id: 'M001',
    subjectCode: 'LA-WZ-20190412',
    name: '张建国',
    gender: '男',
    age: 48,
    bioAge: 53.4,
    lungAge: 57.0,
    mineName: '王庄煤矿',
    jobType: '综采支护工',
    serviceYears: 21,
    dustExposureYears: 18,
    smokingStatus: '已戒烟',
    sampleTypes: ['全血', '血清', '血浆', 'DNA', '诱导痰'],
    freezerPos: 'B2-冰箱03-架A-盒08-C4',
    fev1Fvc: 68.4,
    spO2: 95,
    riskLevel: '高风险',
    riskScore: 82,
    lastExamDate: '2025-10-18',
    followUpStatus: '干预中',
    organScores: {
      respiratory: 58,
      cardiovascular: 74,
      metabolic: 79,
      hepatorenal: 85,
      immune: 66,
      musculoskeletal: 70
    },
    historyTrend: [
      { year: '2021', bioAgeGap: 2.8, fev1Pct: 74.2, riskScore: 64 },
      { year: '2022', bioAgeGap: 3.9, fev1Pct: 72.0, riskScore: 71 },
      { year: '2023', bioAgeGap: 4.8, fev1Pct: 70.1, riskScore: 77 },
      { year: '2024', bioAgeGap: 5.4, fev1Pct: 68.4, riskScore: 82 },
      { year: '2025(干预后)', bioAgeGap: 4.1, fev1Pct: 71.0, riskScore: 73 }
    ]
  },
  {
    id: 'M002',
    subjectCode: 'LA-ZC-20180109',
    name: '王海涛',
    gender: '男',
    age: 42,
    bioAge: 44.2,
    lungAge: 46.5,
    mineName: '漳村煤矿',
    jobType: '掘进机司机',
    serviceYears: 15,
    dustExposureYears: 14,
    smokingStatus: '当前吸烟',
    sampleTypes: ['全血', '血清', '尿液'],
    freezerPos: 'B1-冰箱01-架C-盒12-A7',
    fev1Fvc: 74.8,
    spO2: 97,
    riskLevel: '中风险',
    riskScore: 58,
    lastExamDate: '2025-11-02',
    followUpStatus: '待随访',
    organScores: {
      respiratory: 71,
      cardiovascular: 76,
      metabolic: 68,
      hepatorenal: 82,
      immune: 75,
      musculoskeletal: 78
    },
    historyTrend: [
      { year: '2021', bioAgeGap: 1.1, fev1Pct: 78.5, riskScore: 45 },
      { year: '2022', bioAgeGap: 1.6, fev1Pct: 77.2, riskScore: 49 },
      { year: '2023', bioAgeGap: 2.0, fev1Pct: 75.9, riskScore: 54 },
      { year: '2024', bioAgeGap: 2.2, fev1Pct: 74.8, riskScore: 58 }
    ]
  },
  {
    id: 'M003',
    subjectCode: 'LA-CC-20200883',
    name: '李振华',
    gender: '男',
    age: 36,
    bioAge: 34.8,
    lungAge: 35.0,
    mineName: '常村煤矿',
    jobType: '井下机电巡检',
    serviceYears: 10,
    dustExposureYears: 6,
    smokingStatus: '从不吸烟',
    sampleTypes: ['全血', '血浆', 'DNA'],
    freezerPos: 'B1-冰箱02-架B-盒03-F2',
    fev1Fvc: 83.6,
    spO2: 99,
    riskLevel: '低风险',
    riskScore: 24,
    lastExamDate: '2025-11-15',
    followUpStatus: '已完成',
    organScores: {
      respiratory: 89,
      cardiovascular: 91,
      metabolic: 86,
      hepatorenal: 92,
      immune: 88,
      musculoskeletal: 87
    },
    historyTrend: [
      { year: '2021', bioAgeGap: -0.8, fev1Pct: 84.5, riskScore: 22 },
      { year: '2022', bioAgeGap: -1.0, fev1Pct: 84.1, riskScore: 23 },
      { year: '2023', bioAgeGap: -1.1, fev1Pct: 83.9, riskScore: 24 },
      { year: '2024', bioAgeGap: -1.2, fev1Pct: 83.6, riskScore: 24 }
    ]
  },
  {
    id: 'M004',
    subjectCode: 'LA-YW-20201156',
    name: '陈卫东',
    gender: '男',
    age: 51,
    bioAge: 57.6,
    lungAge: 61.2,
    mineName: '余吾煤业（余吾煤矿）',
    jobType: '采煤机司机',
    serviceYears: 25,
    dustExposureYears: 22,
    smokingStatus: '已戒烟',
    sampleTypes: ['全血', '血清', '血浆', 'DNA', '诱导痰', '尿液'],
    freezerPos: 'B2-冰箱05-架D-盒02-H9',
    fev1Fvc: 65.2,
    spO2: 94,
    riskLevel: '高风险',
    riskScore: 88,
    lastExamDate: '2025-10-29',
    followUpStatus: '干预中',
    organScores: {
      respiratory: 52,
      cardiovascular: 65,
      metabolic: 70,
      hepatorenal: 77,
      immune: 61,
      musculoskeletal: 63
    },
    historyTrend: [
      { year: '2021', bioAgeGap: 4.5, fev1Pct: 69.8, riskScore: 76 },
      { year: '2022', bioAgeGap: 5.3, fev1Pct: 68.1, riskScore: 81 },
      { year: '2023', bioAgeGap: 6.1, fev1Pct: 66.5, riskScore: 85 },
      { year: '2024', bioAgeGap: 6.6, fev1Pct: 65.2, riskScore: 88 }
    ]
  },
  {
    id: 'M005',
    subjectCode: 'LA-WY-20220319',
    name: '刘国强',
    gender: '男',
    age: 45,
    bioAge: 48.1,
    lungAge: 50.4,
    mineName: '五阳煤矿',
    jobType: '通风防尘工',
    serviceYears: 17,
    dustExposureYears: 15,
    smokingStatus: '当前吸烟',
    sampleTypes: ['全血', '血清', '尿液'],
    freezerPos: 'B1-冰箱04-架A-盒09-D5',
    fev1Fvc: 72.1,
    spO2: 96,
    riskLevel: '中风险',
    riskScore: 63,
    lastExamDate: '2025-11-10',
    followUpStatus: '待随访',
    organScores: {
      respiratory: 67,
      cardiovascular: 73,
      metabolic: 71,
      hepatorenal: 80,
      immune: 72,
      musculoskeletal: 75
    },
    historyTrend: [
      { year: '2022', bioAgeGap: 2.2, fev1Pct: 74.0, riskScore: 56 },
      { year: '2023', bioAgeGap: 2.7, fev1Pct: 73.1, riskScore: 60 },
      { year: '2024', bioAgeGap: 3.1, fev1Pct: 72.1, riskScore: 63 }
    ]
  },
  {
    id: 'M006',
    subjectCode: 'LA-CC-20220671',
    name: '赵永胜',
    gender: '男',
    age: 39,
    bioAge: 38.5,
    lungAge: 39.2,
    mineName: '常村煤矿',
    jobType: '安全监测员',
    serviceYears: 12,
    dustExposureYears: 8,
    smokingStatus: '从不吸烟',
    sampleTypes: ['全血', '血清'],
    freezerPos: 'B1-冰箱06-架B-盒04-B1',
    fev1Fvc: 81.2,
    spO2: 98,
    riskLevel: '低风险',
    riskScore: 31,
    lastExamDate: '2025-11-18',
    followUpStatus: '已完成',
    organScores: {
      respiratory: 85,
      cardiovascular: 87,
      metabolic: 83,
      hepatorenal: 89,
      immune: 86,
      musculoskeletal: 84
    },
    historyTrend: [
      { year: '2022', bioAgeGap: -0.3, fev1Pct: 81.8, riskScore: 30 },
      { year: '2023', bioAgeGap: -0.4, fev1Pct: 81.5, riskScore: 31 },
      { year: '2024', bioAgeGap: -0.5, fev1Pct: 81.2, riskScore: 31 }
    ]
  }
]

export const FOLLOW_UP_PLANS = [
  {
    id: 'FP-2025-Q4-01',
    cohortName: '潞安煤矿高接尘工龄（≥15年）重点随访队列',
    mineScope: '王庄煤矿 / 常村煤矿 / 余吾煤矿',
    targetCount: 2450,
    completedCount: 2186,
    abnormalFound: 164,
    cycle: '每 6 个月',
    nextDeadline: '2025-12-31',
    leadHospital: '潞安总医院职业病防治中心',
    status: '进行中'
  },
  {
    id: 'FP-2025-Q4-02',
    cohortName: '疑似小气道功能障碍早期逆转追踪队列',
    mineScope: '全部 5 大核心矿井',
    targetCount: 1120,
    completedCount: 985,
    abnormalFound: 89,
    cycle: '每 3 个月',
    nextDeadline: '2025-12-15',
    leadHospital: '常村煤矿职工医院呼吸康复科',
    status: '进行中'
  },
  {
    id: 'FP-2025-Q3-03',
    cohortName: '2024年度入组矿工基线满1周年常规随访',
    mineScope: '漳村煤矿 / 五阳煤矿',
    targetCount: 3600,
    completedCount: 3542,
    abnormalFound: 72,
    cycle: '年度随访',
    nextDeadline: '2025-11-30',
    leadHospital: '潞安总医院漳村分院体检中心',
    status: '已结项'
  }
]

export const INTERVENTION_PROGRAMS = [
  {
    id: 'INT-01',
    title: '井下高粉尘暴露岗位个体防护升级 + 鼻腔冲洗干预',
    category: '工程与个体防护',
    enrolled: 640,
    adherenceRate: 92.4,
    avgRiskDrop: '-14.2%',
    fev1Improvement: '+3.1%',
    owner: '各矿区工会劳保部',
    tagColor: 'primary'
  },
  {
    id: 'INT-02',
    title: '肺龄早衰矿工居家呼吸康复训练（缩唇腹式呼吸 + 呼吸训练器）',
    category: '呼吸运动康复',
    enrolled: 412,
    adherenceRate: 86.8,
    avgRiskDrop: '-18.6%',
    fev1Improvement: '+4.8%',
    owner: '依托医院呼吸康复门诊',
    tagColor: 'success'
  },
  {
    id: 'INT-03',
    title: '吸烟合并慢阻肺高危矿工数字戒烟门诊联合干预',
    category: '行为生活方式',
    enrolled: 530,
    adherenceRate: 78.5,
    avgRiskDrop: '-21.0%',
    fev1Improvement: '+3.9%',
    owner: '矿区健康管理师团队',
    tagColor: 'warning'
  },
  {
    id: 'INT-04',
    title: '抗氧化膳食营养补充与系统性低度炎症调控方案',
    category: '抗衰营养干预',
    enrolled: 295,
    adherenceRate: 89.2,
    avgRiskDrop: '-11.5%',
    fev1Improvement: '+2.2%',
    owner: '衰老医学联合课题组',
    tagColor: 'danger'
  }
]

import { ref } from 'vue'

// ==================== Reactive Store for Live Interactive Operations ====================

export interface BioSampleRecord {
  id: string
  barcode: string
  subjectCode: string
  minerName: string
  mineName: string
  sampleType: '全血' | '血清' | '血浆' | 'DNA' | '诱导痰' | '尿液'
  volumeUl: number
  remainUl: number
  freezerName: string
  boxCode: string
  wellPos: string
  collectedDate: string
  freezeThawCount: number
  qualityGrade: 'A级合格' | '轻度溶血' | '待复检'
  status: '在库' | '已出库' | '待质检'
}

export interface QuestionnaireRecord {
  id: string
  qCode: string
  subjectCode: string
  minerName: string
  mineName: string
  jobType: string
  dustYears: number
  smokingStatus: '从不吸烟' | '已戒烟' | '当前吸烟'
  packYears: number
  maskCompliance: '全程规范佩戴' | '偶尔摘除' | '佩戴不足'
  coughSymptom: '无症状' | '偶发干咳' | '慢性咳痰'
  dyspneaMmrc: 0 | 1 | 2 | 3 | 4
  sleepHours: number
  symptomScore: number
  completeness: number
  qcStatus: '质控通过' | '待复核' | '逻辑异常'
  qcIssue: string
  filledAt: string
}

export interface DataConnector {
  id: string
  name: string
  sourceOrg: string
  protocol: string
  dataType: string
  todayCount: number
  totalSynced: number
  lastSyncTime: string
  status: '在线实时' | '定时批处理' | '待检验'
}

export interface IngestionLog {
  id: string
  batchNo: string
  sourceName: string
  targetModule: '煤矿工人档案' | '生物样本库' | '流调问卷' | '体检报告'
  rowsParsed: number
  rowsImported: number
  rowsRejected: number
  operator: string
  importedAt: string
  status: '入库成功' | '部分拦截'
}

export const minerStore = ref<MinerRecord[]>([...MINER_RECORDS])

export const bioSampleStore = ref<BioSampleRecord[]>([
  {
    id: 'BS-001',
    barcode: 'BIO-LA-2025-C0401',
    subjectCode: 'LA-WZ-20190412',
    minerName: '张建国',
    mineName: '王庄煤矿',
    sampleType: '全血',
    volumeUl: 500,
    remainUl: 450,
    freezerName: 'B1-超低温冰箱01 (-80℃)',
    boxCode: '架A-盒08',
    wellPos: 'C4',
    collectedDate: '2025-10-18',
    freezeThawCount: 0,
    qualityGrade: 'A级合格',
    status: '在库'
  },
  {
    id: 'BS-002',
    barcode: 'BIO-LA-2025-C0402',
    subjectCode: 'LA-WZ-20190412',
    minerName: '张建国',
    mineName: '王庄煤矿',
    sampleType: 'DNA',
    volumeUl: 200,
    remainUl: 180,
    freezerName: 'B1-超低温冰箱01 (-80℃)',
    boxCode: '架A-盒08',
    wellPos: 'C5',
    collectedDate: '2025-10-18',
    freezeThawCount: 1,
    qualityGrade: 'A级合格',
    status: '在库'
  },
  {
    id: 'BS-003',
    barcode: 'BIO-LA-2025-A0701',
    subjectCode: 'LA-ZC-20180109',
    minerName: '王海涛',
    mineName: '漳村煤矿',
    sampleType: '血浆',
    volumeUl: 500,
    remainUl: 500,
    freezerName: 'B1-超低温冰箱01 (-80℃)',
    boxCode: '架C-盒12',
    wellPos: 'A7',
    collectedDate: '2025-11-02',
    freezeThawCount: 0,
    qualityGrade: 'A级合格',
    status: '在库'
  },
  {
    id: 'BS-004',
    barcode: 'BIO-LA-2025-F0201',
    subjectCode: 'LA-CC-20200883',
    minerName: '李振华',
    mineName: '常村煤矿',
    sampleType: '血清',
    volumeUl: 500,
    remainUl: 320,
    freezerName: 'B1-超低温冰箱02 (-80℃)',
    boxCode: '架B-盒03',
    wellPos: 'F2',
    collectedDate: '2025-11-15',
    freezeThawCount: 1,
    qualityGrade: 'A级合格',
    status: '在库'
  },
  {
    id: 'BS-005',
    barcode: 'BIO-LA-2025-H0901',
    subjectCode: 'LA-YW-20201156',
    minerName: '陈卫东',
    mineName: '余吾煤业（余吾煤矿）',
    sampleType: '诱导痰',
    volumeUl: 1000,
    remainUl: 600,
    freezerName: 'B2-超低温冰箱05 (-80℃)',
    boxCode: '架D-盒02',
    wellPos: 'H9',
    collectedDate: '2025-10-29',
    freezeThawCount: 1,
    qualityGrade: 'A级合格',
    status: '在库'
  },
  {
    id: 'BS-006',
    barcode: 'BIO-LA-2025-D0501',
    subjectCode: 'LA-WY-20220319',
    minerName: '刘国强',
    mineName: '五阳煤矿',
    sampleType: '尿液',
    volumeUl: 1500,
    remainUl: 1500,
    freezerName: 'B1-超低温冰箱04 (-80℃)',
    boxCode: '架A-盒09',
    wellPos: 'D5',
    collectedDate: '2025-11-10',
    freezeThawCount: 0,
    qualityGrade: '轻度溶血',
    status: '待质检'
  },
  {
    id: 'BS-007',
    barcode: 'BIO-LA-2025-B0101',
    subjectCode: 'LA-CC-20220671',
    minerName: '赵永胜',
    mineName: '常村煤矿',
    sampleType: '全血',
    volumeUl: 500,
    remainUl: 0,
    freezerName: 'B1-超低温冰箱06 (-80℃)',
    boxCode: '架B-盒04',
    wellPos: 'B1',
    collectedDate: '2025-11-18',
    freezeThawCount: 2,
    qualityGrade: 'A级合格',
    status: '已出库'
  },
  {
    id: 'BS-008',
    barcode: 'BIO-LA-2025-E0308',
    subjectCode: 'LA-WZ-20210504',
    minerName: '孙志强',
    mineName: '王庄煤矿',
    sampleType: 'DNA',
    volumeUl: 200,
    remainUl: 200,
    freezerName: 'B1-超低温冰箱02 (-80℃)',
    boxCode: '架A-盒05',
    wellPos: 'E3',
    collectedDate: '2025-11-21',
    freezeThawCount: 0,
    qualityGrade: 'A级合格',
    status: '在库'
  },
  {
    id: 'BS-009',
    barcode: 'BIO-LA-2025-G0602',
    subjectCode: 'LA-WY-20210918',
    minerName: '周文斌',
    mineName: '五阳煤矿',
    sampleType: '血浆',
    volumeUl: 500,
    remainUl: 450,
    freezerName: 'B1-超低温冰箱03 (-80℃)',
    boxCode: '架C-盒07',
    wellPos: 'G6',
    collectedDate: '2025-11-24',
    freezeThawCount: 0,
    qualityGrade: 'A级合格',
    status: '在库'
  },
  {
    id: 'BS-010',
    barcode: 'BIO-LA-2025-A0209',
    subjectCode: 'LA-YW-20220772',
    minerName: '马向东',
    mineName: '余吾煤业（余吾煤矿）',
    sampleType: '血清',
    volumeUl: 500,
    remainUl: 500,
    freezerName: 'B2-超低温冰箱05 (-80℃)',
    boxCode: '架B-盒01',
    wellPos: 'A2',
    collectedDate: '2025-11-27',
    freezeThawCount: 0,
    qualityGrade: '待复检',
    status: '待质检'
  }
])

export const questionnaireStore = ref<QuestionnaireRecord[]>([
  {
    id: 'Q-001',
    qCode: 'QN-2025-08812',
    subjectCode: 'LA-WZ-20190412',
    minerName: '张建国',
    mineName: '王庄煤矿',
    jobType: '综采支护工',
    dustYears: 18,
    smokingStatus: '已戒烟',
    packYears: 15,
    maskCompliance: '全程规范佩戴',
    coughSymptom: '慢性咳痰',
    dyspneaMmrc: 2,
    sleepHours: 6.2,
    symptomScore: 68,
    completeness: 100,
    qcStatus: '质控通过',
    qcIssue: '无异常',
    filledAt: '2025-10-18 09:32'
  },
  {
    id: 'Q-002',
    qCode: 'QN-2025-08845',
    subjectCode: 'LA-ZC-20180109',
    minerName: '王海涛',
    mineName: '漳村煤矿',
    jobType: '掘进机司机',
    dustYears: 14,
    smokingStatus: '从不吸烟',
    packYears: 12,
    maskCompliance: '偶尔摘除',
    coughSymptom: '偶发干咳',
    dyspneaMmrc: 1,
    sleepHours: 6.8,
    symptomScore: 46,
    completeness: 95,
    qcStatus: '逻辑异常',
    qcIssue: '吸烟状态勾选“从不吸烟”，但吸烟包年填报为 12 包年',
    filledAt: '2025-11-02 14:15'
  },
  {
    id: 'Q-003',
    qCode: 'QN-2025-09011',
    subjectCode: 'LA-CC-20200883',
    minerName: '李振华',
    mineName: '常村煤矿',
    jobType: '井下机电巡检',
    dustYears: 6,
    smokingStatus: '从不吸烟',
    packYears: 0,
    maskCompliance: '全程规范佩戴',
    coughSymptom: '无症状',
    dyspneaMmrc: 0,
    sleepHours: 7.5,
    symptomScore: 12,
    completeness: 100,
    qcStatus: '质控通过',
    qcIssue: '无异常',
    filledAt: '2025-11-15 10:08'
  },
  {
    id: 'Q-004',
    qCode: 'QN-2025-09106',
    subjectCode: 'LA-YW-20201156',
    minerName: '陈卫东',
    mineName: '余吾煤业（余吾煤矿）',
    jobType: '采煤机司机',
    dustYears: 22,
    smokingStatus: '已戒烟',
    packYears: 24,
    maskCompliance: '偶尔摘除',
    coughSymptom: '慢性咳痰',
    dyspneaMmrc: 3,
    sleepHours: 5.5,
    symptomScore: 84,
    completeness: 100,
    qcStatus: '待复核',
    qcIssue: 'mMRC 呼吸困难评分 ≥3 级，需职防医师复核转介',
    filledAt: '2025-10-29 11:20'
  },
  {
    id: 'Q-005',
    qCode: 'QN-2025-09238',
    subjectCode: 'LA-WY-20220319',
    minerName: '刘国强',
    mineName: '五阳煤矿',
    jobType: '通风防尘工',
    dustYears: 15,
    smokingStatus: '当前吸烟',
    packYears: 18,
    maskCompliance: '佩戴不足',
    coughSymptom: '偶发干咳',
    dyspneaMmrc: 2,
    sleepHours: 6.0,
    symptomScore: 62,
    completeness: 88,
    qcStatus: '待复核',
    qcIssue: '家庭既往呼吸病史选填项缺失 2 项',
    filledAt: '2025-11-10 16:42'
  },
  {
    id: 'Q-006',
    qCode: 'QN-2025-09310',
    subjectCode: 'LA-CC-20220671',
    minerName: '赵永胜',
    mineName: '常村煤矿',
    jobType: '安全监测员',
    dustYears: 8,
    smokingStatus: '从不吸烟',
    packYears: 0,
    maskCompliance: '全程规范佩戴',
    coughSymptom: '无症状',
    dyspneaMmrc: 0,
    sleepHours: 7.8,
    symptomScore: 15,
    completeness: 100,
    qcStatus: '质控通过',
    qcIssue: '无异常',
    filledAt: '2025-11-18 09:05'
  }
])

export const dataConnectorStore = ref<DataConnector[]>([
  {
    id: 'CONN-LIS',
    name: '矿区依托医院 LIS/体检系统接口',
    sourceOrg: '潞安总医院 / 常村煤矿职工医院等 5 家',
    protocol: 'HL7 FHIR / REST JSON',
    dataType: '职业体检报告、肺功能、胸片结论',
    todayCount: 186,
    totalSynced: 201809,
    lastSyncTime: '2025-12-02 19:45:12',
    status: '在线实时'
  },
  {
    id: 'CONN-LIMS',
    name: '中心生物样本库 LIMS 扫码同步网关',
    sourceOrg: '长治潞安生物样本中心库',
    protocol: 'WebSocket / Barcode API',
    dataType: '全血/血浆/DNA冻存管位与温控记录',
    todayCount: 64,
    totalSynced: 23320,
    lastSyncTime: '2025-12-02 19:50:04',
    status: '在线实时'
  },
  {
    id: 'CONN-PAD',
    name: '矿区流调电子问卷平板端归集通道',
    sourceOrg: '各矿区工会健康服务站',
    protocol: 'HTTPS JSON Schema',
    dataType: '职业暴露史、吸烟饮酒、mMRC呼吸问卷',
    todayCount: 42,
    totalSynced: 27180,
    lastSyncTime: '2025-12-02 18:30:00',
    status: '在线实时'
  },
  {
    id: 'CONN-ENV',
    name: '井下作业面粉尘与环境监测台账同步',
    sourceOrg: '各矿通风防尘科',
    protocol: 'SFTP / CSV 批量导入',
    dataType: '总粉尘、呼吸性粉尘、游离SiO2、噪声合格率',
    todayCount: 2,
    totalSynced: 44,
    lastSyncTime: '2025-12-01 23:00:00',
    status: '定时批处理'
  }
])

export const ingestionLogStore = ref<IngestionLog[]>([
  {
    id: 'LOG-101',
    batchNo: 'IMP-20251202-01',
    sourceName: '潞安总医院王庄分院体检中心_2024批次.xlsx',
    targetModule: '体检报告',
    rowsParsed: 320,
    rowsImported: 318,
    rowsRejected: 2,
    operator: '雷立健',
    importedAt: '2025-12-02 16:20',
    status: '部分拦截'
  },
  {
    id: 'LOG-102',
    batchNo: 'IMP-20251202-02',
    sourceName: '常村煤矿_全血与DNA冻存扫码单.csv',
    targetModule: '生物样本库',
    rowsParsed: 128,
    rowsImported: 128,
    rowsRejected: 0,
    operator: '王医生',
    importedAt: '2025-12-02 14:05',
    status: '入库成功'
  },
  {
    id: 'LOG-103',
    batchNo: 'IMP-20251201-09',
    sourceName: '余吾煤矿_井下工龄流调电子问卷包.json',
    targetModule: '流调问卷',
    rowsParsed: 215,
    rowsImported: 215,
    rowsRejected: 0,
    operator: '张干事',
    importedAt: '2025-12-01 19:12',
    status: '入库成功'
  }
])
