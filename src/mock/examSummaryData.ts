// 潞安煤业工人 2020-2024 年度健康体检结果总结报告 — 核心结构化数据

export const EXAM_YEARS = ['2020', '2021', '2022', '2023', '2024'] as const

export const EXAM_OVERVIEW = {
  totalPersonTimes: 201809,
  maleTotal: 186671,
  femaleTotal: 15138,
  maleRatio: 92.5,
  femaleRatio: 7.5,
  avgAge: '42.3 ± 8.5 岁',
  peakAgeGroup: '31-40岁 (42.0%)',
  peakServiceYears: '11-20年 (46.4%)',
  topJobType: '采掘操作作业 (43.6%)'
}

// 表1 / 1.2 历年体检总人次及男女构成
export const YEARLY_HEADCOUNT = [
  { year: '2020', total: 32771, male: 30404, female: 2367, malePct: 92.8, femalePct: 7.2 },
  { year: '2021', total: 44814, male: 41558, female: 3256, malePct: 92.7, femalePct: 7.3 },
  { year: '2022', total: 42433, male: 39237, female: 3196, malePct: 92.5, femalePct: 7.5 },
  { year: '2023', total: 38470, male: 35320, female: 3150, malePct: 91.8, femalePct: 8.2 },
  { year: '2024', total: 43321, male: 40152, female: 3169, malePct: 92.7, femalePct: 7.3 }
]

// 表2 2024年体检人群年龄、工龄、工种结构
export const DEMOGRAPHICS_2024 = {
  ageGroups: [
    { name: '21-30岁', count: 5387, pct: 12.5 },
    { name: '31-40岁', count: 18154, pct: 42.0 },
    { name: '41-50岁', count: 12967, pct: 30.0 },
    { name: '51-60岁', count: 6665, pct: 15.4 }
  ],
  serviceYears: [
    { name: '≤1年', count: 3306, pct: 8.0 },
    { name: '2-10年', count: 10758, pct: 26.1 },
    { name: '11-20年', count: 19134, pct: 46.4 },
    { name: '≥21年', count: 8030, pct: 19.5 }
  ],
  jobTypes: [
    { name: '采掘操作作业', count: 15608, pct: 43.6 },
    { name: '运输操作作业', count: 7084, pct: 19.8 },
    { name: '井下电气作业', count: 5457, pct: 15.2 },
    { name: '安全检查作业', count: 4088, pct: 11.4 },
    { name: '安全检测监控作业', count: 1883, pct: 5.3 },
    { name: '瓦斯检查作业', count: 782, pct: 2.2 },
    { name: '煤矿地测作业', count: 548, pct: 1.5 },
    { name: '煤矿防突作业', count: 262, pct: 0.7 },
    { name: '井下爆破作业', count: 74, pct: 0.2 },
    { name: '瓦斯抽采作业', count: 15, pct: 0.04 }
  ]
}

// 表5-1 ~ 表5-5 重点疾病5年检出率趋势 (%)
export const DISEASE_TRENDS = [
  { name: '超重', category: 'BMI代谢', color: '#2563EB', rates: [34.93, 34.59, 33.86, 34.74, 34.84], nationalRef: 34.3, trend: '高位平稳' },
  { name: '单次血压异常', category: '代谢/心血管', color: '#EF4444', rates: [23.13, 27.76, 27.21, 29.38, 31.29], nationalRef: 27.5, trend: '持续上升' },
  { name: '肥胖', category: 'BMI代谢', color: '#F59E0B', rates: [24.78, 23.68, 23.43, 26.41, 27.69], nationalRef: 16.4, trend: '显著高于国标' },
  { name: '红细胞计数异常', category: '血常规', color: '#8B5CF6', rates: [18.07, 22.86, 20.46, 19.93, 26.75], nationalRef: null, trend: '显著上升' },
  { name: '尿糖异常', category: '代谢性疾病', color: '#06B6D4', rates: [7.05, 7.37, 7.81, 8.44, 7.85], nationalRef: 11.9, trend: '稳中有升' },
  { name: '肺结节', category: '呼吸系统', color: '#EC4899', rates: [2.43, 3.91, 4.00, 3.24, 4.14], nationalRef: null, trend: '小幅上升' },
  { name: '听力异常', category: '纯音听阈', color: '#10B981', rates: [2.19, 2.23, 2.62, 1.92, 1.56], nationalRef: null, trend: '稳步下降' },
  { name: '肺功能异常', category: '呼吸系统', color: '#64748B', rates: [1.70, 0.25, 0.22, 0.08, 0.10], nationalRef: 8.6, trend: '持续低位' }
]

// 2024年不同性别重点疾病检出率对比 (%)
export const GENDER_COMPARISON_2024 = [
  { disease: '超重', male: 35.57, female: 25.47, total: 34.84 },
  { disease: '单次血压异常', male: 32.33, female: 18.00, total: 31.29 },
  { disease: '肥胖', male: 28.64, female: 15.51, total: 27.69 },
  { disease: '红细胞计数异常', male: 27.98, female: 10.97, total: 26.75 },
  { disease: '脂肪肝(彩超)', male: 12.82, female: 4.64, total: 10.52 },
  { disease: '尿糖异常', male: 7.99, female: 6.03, total: 7.85 },
  { disease: '肺结节', male: 4.24, female: 2.14, total: 4.14 },
  { disease: '听力异常', male: 1.65, female: 0.54, total: 1.56 }
]

// 2024年不同年龄组重点疾病检出率 (%)
export const AGE_STRATIFICATION_2024 = {
  groups: ['21-30岁', '31-40岁', '41-50岁', '51-60岁'],
  series: [
    { name: '单次血压异常', color: '#EF4444', data: [17.10, 26.48, 38.21, 48.42] },
    { name: '超重', color: '#2563EB', data: [27.66, 33.93, 38.15, 38.93] },
    { name: '肥胖', color: '#F59E0B', data: [25.17, 28.41, 28.80, 25.90] },
    { name: '红细胞计数异常', color: '#8B5CF6', data: [35.13, 29.45, 21.70, 19.26] },
    { name: '尿糖异常', color: '#06B6D4', data: [4.53, 6.19, 9.79, 12.95] },
    { name: '肺结节', color: '#EC4899', data: [1.15, 2.55, 4.93, 10.04] },
    { name: '听力异常', color: '#10B981', data: [0.19, 0.76, 2.20, 4.75] }
  ]
}

// 2024年各工种重点疾病检出率矩阵 (%)
export const JOB_DISEASE_MATRIX_2024 = [
  { job: '采掘操作作业', n: 15608, overweight: 36.05, obese: 28.36, bp: 33.48, glucose: 8.13, nodule: 4.94, rbc: 24.56 },
  { job: '运输操作作业', n: 7084, overweight: 33.85, obese: 27.95, bp: 32.74, glucose: 9.38, nodule: 3.91, rbc: 24.99 },
  { job: '井下电气作业', n: 5457, overweight: 35.75, obese: 27.51, bp: 31.92, glucose: 7.46, nodule: 3.64, rbc: 28.59 },
  { job: '安全检查作业', n: 4088, overweight: 36.06, obese: 33.93, bp: 34.60, glucose: 9.72, nodule: 4.24, rbc: 29.67 },
  { job: '安全检测监控作业', n: 1883, overweight: 31.07, obese: 24.06, bp: 25.98, glucose: 7.29, nodule: 2.56, rbc: 26.99 },
  { job: '瓦斯检查作业', n: 782, overweight: 39.26, obese: 27.62, bp: 33.29, glucose: 8.73, nodule: 5.62, rbc: 26.59 },
  { job: '煤矿地测作业', n: 548, overweight: 36.31, obese: 30.66, bp: 31.39, glucose: 8.13, nodule: 2.95, rbc: 28.88 },
  { job: '煤矿防突作业', n: 262, overweight: 27.86, obese: 25.95, bp: 32.32, glucose: 6.02, nodule: 3.57, rbc: 20.91 },
  { job: '井下爆破作业', n: 74, overweight: 31.08, obese: 35.14, bp: 29.73, glucose: 5.41, nodule: 8.11, rbc: 27.03 }
]

// 表3 主要体检指标异常结果检出情况（2020-2024）
export const INDICATOR_ABNORMAL_TABLE = [
  { group: '常规检查', item: 'BMI <18.5 或 >24.9', y2020: '60.95%', y2021: '59.73%', y2022: '58.92%', y2023: '62.38%', y2024: '63.67%', count2024: 27460, level: 'high' },
  { group: '常规检查', item: '单次血压异常 (SBP≥140/DBP≥90)', y2020: '26.88%', y2021: '31.66%', y2022: '31.44%', y2023: '33.00%', y2024: '33.19%', count2024: 14323, level: 'high' },
  { group: '尿常规', item: '尿比重 [SG] 异常', y2020: '45.85%', y2021: '44.10%', y2022: '50.69%', y2023: '50.29%', y2024: '56.86%', count2024: 24164, level: 'high' },
  { group: '尿常规', item: '酸碱度 [PH] 异常', y2020: '14.34%', y2021: '13.37%', y2022: '16.56%', y2023: '15.42%', y2024: '33.91%', count2024: 14410, level: 'high' },
  { group: '血常规', item: '红细胞总数 [RBC] 异常', y2020: '18.82%', y2021: '23.64%', y2022: '21.19%', y2023: '20.69%', y2024: '27.60%', count2024: 11899, level: 'high' },
  { group: '尿常规', item: '尿蛋白 [PRO]+', y2020: '16.29%', y2021: '15.05%', y2022: '17.07%', y2023: '24.64%', y2024: '23.49%', count2024: 9986, level: 'mid' },
  { group: '生化检查', item: '谷丙转氨酶 [ALT] 异常', y2020: '20.90%', y2021: '21.48%', y2022: '18.48%', y2023: '21.08%', y2024: '20.99%', count2024: 9051, level: 'mid' },
  { group: '血常规', item: '血小板总数 [PLT] 异常', y2020: '16.66%', y2021: '16.38%', y2022: '15.13%', y2023: '21.46%', y2024: '19.07%', count2024: 8223, level: 'mid' },
  { group: '尿常规', item: '潜血 [BLD]+', y2020: '15.77%', y2021: '14.41%', y2022: '12.27%', y2023: '12.31%', y2024: '12.12%', count2024: 5152, level: 'mid' },
  { group: '尿常规', item: '葡萄糖 [GLU]+', y2020: '4.47%', y2021: '4.18%', y2022: '4.88%', y2023: '5.39%', y2024: '11.90%', count2024: 5060, level: 'mid' },
  { group: '血常规', item: '血红蛋白 [HGB] 异常', y2020: '8.02%', y2021: '7.90%', y2022: '6.80%', y2023: '8.59%', y2024: '9.58%', count2024: 4128, level: 'low' },
  { group: '心电图', item: '心律失常', y2020: '5.91%', y2021: '5.26%', y2022: '9.86%', y2023: '7.29%', y2024: '7.57%', count2024: 3299, level: 'low' },
  { group: '肺功能', item: '一秒率 [FEV1/FVC] 异常', y2020: '8.43%', y2021: '7.62%', y2022: '6.65%', y2023: '9.05%', y2024: '6.68%', count2024: 2893, level: 'low' },
  { group: '肺功能', item: '用力肺活量 [FVC] 异常', y2020: '9.00%', y2021: '11.50%', y2022: '9.63%', y2023: '8.99%', y2024: '6.66%', count2024: 2884, level: 'low' }
]

export const KEY_FINDINGS = [
  {
    tag: '代谢与心血管高发',
    type: 'danger',
    title: '超重/肥胖与血压异常呈显著上升态势',
    desc: '2024年肥胖检出率达 27.69%（远高于全国一般人群 16.4%），单次血压异常由 2020 年 23.13% 升至 2024 年 31.29%；51-60岁年龄组血压异常高达 48.42%，需重点开展代谢与心血管早筛干预。'
  },
  {
    tag: '红细胞指标异动',
    type: 'warning',
    title: '红细胞计数异常率升至 26.75% 且呈年轻化特征',
    desc: '红细胞计数异常自 2020 年 18.07% 上升至 2024 年 26.75%，男性 (27.98%) 显著高于女性 (10.97%)，且随年龄升高呈下降趋势，21-30岁青年矿工检出率最高达 35.13%。'
  },
  {
    tag: '呼吸与听力职业防护',
    type: 'primary',
    title: '井下爆破与采掘工种肺结节风险突出，听力异常逐年改善',
    desc: '2024年肺结节检出率 4.14%（51-60岁达 10.04%），井下爆破作业 (8.11%) 与瓦斯检查作业 (5.62%) 居前；纯音听阈异常由 2022 年 2.62% 降至 2024 年 1.56%，噪声防护初见成效。'
  },
  {
    tag: '肝肾与尿液监测',
    type: 'success',
    title: '谷丙转氨酶 ALT 异常稳定在 21% 左右，尿比重异常超五成',
    desc: 'ALT 异常 5 年稳定于 18.48%–21.48%，尿比重 [SG] 异常 2024 年达 56.86%，提示井下作业职工普遍存在饮水不足与劳作脱水倾向，建议强化班中补液与肝功随访。'
  }
]
