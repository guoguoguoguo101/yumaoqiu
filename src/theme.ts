import { ref, watch } from 'vue'
import * as echarts from 'echarts'

export type ThemeName = 'classic' | 'minimal' | 'dark' | 'glass'

export const THEMES: { value: ThemeName; label: string; desc: string; swatch: string[] }[] = [
  { value: 'classic', label: '经典蓝', desc: '最初版 · 深色侧栏 + 多页签', swatch: ['#111c35', '#2563eb', '#f2f6fc'] },
  { value: 'minimal', label: '极简', desc: '暖白 + 黑 + 青绿点缀', swatch: ['#f6f6f3', '#111111', '#0d9488'] },
  { value: 'dark', label: '科技大屏', desc: '黑底发光 · 适合挂墙', swatch: ['#03060d', '#22d3ee', '#a78bfa'] },
  { value: 'glass', label: '毛玻璃', desc: '通透半透明 · Apple 风', swatch: ['#c7d7fe', '#ffffff', '#007aff'] }
]

const saved = localStorage.getItem('app-theme') as ThemeName | null
export const theme = ref<ThemeName>(saved && THEMES.some((t) => t.value === saved) ? saved : 'minimal')

function apply(t: ThemeName) {
  const el = document.documentElement
  el.dataset.theme = t
  el.classList.toggle('dark', t === 'dark') // Element Plus dark css vars
  localStorage.setItem('app-theme', t)
}
apply(theme.value)
watch(theme, apply)

// ECharts themes so charts follow the UI
echarts.registerTheme('app-dark', {
  backgroundColor: 'transparent',
  textStyle: { color: '#94a3b8' },
  legend: { textStyle: { color: '#94a3b8' } },
  categoryAxis: {
    axisLine: { lineStyle: { color: 'rgba(148,163,184,.25)' } },
    axisLabel: { color: '#94a3b8' },
    splitLine: { lineStyle: { color: 'rgba(148,163,184,.08)' } }
  },
  valueAxis: {
    axisLine: { lineStyle: { color: 'rgba(148,163,184,.25)' } },
    axisLabel: { color: '#94a3b8' },
    nameTextStyle: { color: '#94a3b8' },
    splitLine: { lineStyle: { color: 'rgba(148,163,184,.08)' } }
  },
  radar: { axisName: { color: '#cbd5e1' }, splitLine: { lineStyle: { color: 'rgba(148,163,184,.18)' } }, splitArea: { areaStyle: { color: ['transparent'] } }, axisLine: { lineStyle: { color: 'rgba(148,163,184,.18)' } } }
})
echarts.registerTheme('app-light', { backgroundColor: 'transparent' })

export function chartTheme() {
  return theme.value === 'dark' ? 'app-dark' : 'app-light'
}

/** Map palette for the modern dashboard */
export function mapPalette() {
  switch (theme.value) {
    case 'glass':
      return {
        area: 'rgba(255,255,255,0.45)', border: 'rgba(255,255,255,0.95)', label: '#6e6e73', hover: 'rgba(255,255,255,0.75)',
        point: 'rgba(0,122,255,0.18)', pointBorder: '#007aff', pointLabel: '#1d1d1f', selected: '#007aff',
        tipBg: 'rgba(255,255,255,0.85)', tipInk: '#1d1d1f', barA: '#007aff', barB: '#5ac8fa'
      }
    case 'dark':
      return {
        area: '#0b1424', border: '#1e3a5f', label: '#64748b', hover: '#12233d',
        point: 'rgba(34,211,238,0.2)', pointBorder: '#22d3ee', pointLabel: '#cbd5e1', selected: '#22d3ee',
        tipBg: '#0b1220', tipInk: '#e2e8f0', barA: '#22d3ee', barB: '#a78bfa'
      }
    default:
      return {
        area: '#f4f4f0', border: '#d4d4cf', label: '#a1a1aa', hover: '#ebebe5',
        point: 'rgba(13,148,136,0.18)', pointBorder: '#0d9488', pointLabel: '#52525b', selected: '#111',
        tipBg: '#111', tipInk: '#fff', barA: '#111', barB: '#0d9488'
      }
  }
}
