import { ref, watch } from 'vue'

export type CohortMode = 'both' | 'luan' | 'laojunying'

export const COHORT_OPTIONS: {
  value: CohortMode
  label: string
  short: string
  badge: string
  region: string
  desc: string
}[] = [
  {
    value: 'both',
    label: '全部队列',
    short: '全部队列',
    badge: '全域总览',
    region: '山西省多中心队列',
    desc: '人群健康队列与生物样本资产总览'
  },
  {
    value: 'luan',
    label: '潞安煤矿队列',
    short: '潞安煤矿',
    badge: '职业队列',
    region: '长治市 5 大核心煤矿',
    desc: '潞安煤业职业健康队列与生物样本总览'
  },
  {
    value: 'laojunying',
    label: '老军营社区队列',
    short: '老军营社区',
    badge: '社区队列',
    region: '太原市迎泽区老军营',
    desc: '太原老军营社区人群健康队列总览'
  }
]

const saved = localStorage.getItem('app-cohort') as CohortMode | null
export const activeCohort = ref<CohortMode>(
  saved && COHORT_OPTIONS.some((o) => o.value === saved) ? saved : 'both'
)

watch(activeCohort, (val) => {
  localStorage.setItem('app-cohort', val)
})

export function currentCohortMeta() {
  return COHORT_OPTIONS.find((o) => o.value === activeCohort.value) || COHORT_OPTIONS[0]
}
