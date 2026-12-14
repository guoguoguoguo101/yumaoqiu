<script setup lang="ts">
import { ref, watch, computed, provide } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  LayoutDashboard,
  Database,
  DatabaseZap,
  ClipboardCheck,
  CalendarClock,
  HeartPulse,
  ShieldAlert,
  Sparkles,
  Settings,
  Calculator,
  FileBarChart2,
  Award,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Bell,
  EyeOff,
  Eye,
  X
} from 'lucide-vue-next'
import { ElMessage } from 'element-plus'
import ThemeSwitcher from '@/components/ThemeSwitcher.vue'
import { activeCohort } from '@/cohort'

const route = useRoute()
const router = useRouter()

const isCollapsed = ref(false)
const mobileOpen = ref(false)
const privacyMasked = ref(false)
const quickSearch = ref('')

function toggleSidebar() {
  if (window.innerWidth <= 768) {
    mobileOpen.value = !mobileOpen.value
    isCollapsed.value = false
  } else {
    isCollapsed.value = !isCollapsed.value
  }
}

function goNav(path: string) {
  router.push(path)
  mobileOpen.value = false
}

provide('privacyMasked', privacyMasked)

interface NavItem {
  path: string
  title: string
  subtitle: string
  icon: any
  badge?: string
  badgeType?: 'blue' | 'amber' | 'rose'
}

const navItems: NavItem[] = [
  {
    path: '/',
    title: '首页 · 数据地图',
    subtitle: '矿点工人与全域资产',
    icon: LayoutDashboard
  },
  {
    path: '/exam-summary',
    title: '历年体检汇总',
    subtitle: '2020-2024 · 20.18万',
    icon: FileBarChart2,
    badge: '5年',
    badgeType: 'blue'
  },
  {
    path: '/achievements',
    title: '科研成果展示',
    subtitle: '基金·论文·专利产出',
    icon: Award,
    badge: 'NEW',
    badgeType: 'amber'
  },
  {
    path: '/data-hub',
    title: '数据接入与提取',
    subtitle: '多源汇入与按需导出',
    icon: DatabaseZap,
    badge: 'ETL',
    badgeType: 'blue'
  },
  {
    path: '/baseline',
    title: '样本记录与基线',
    subtitle: '生物样本多维筛选',
    icon: Database,
    badge: '2.0w+',
    badgeType: 'blue'
  },
  {
    path: '/questionnaire',
    title: '流调问卷处理',
    subtitle: '质控纠偏与症状评分',
    icon: ClipboardCheck,
    badge: '3异常',
    badgeType: 'amber'
  },
  {
    path: '/followup',
    title: '队列随访管理',
    subtitle: '纵向追踪与结局记录',
    icon: CalendarClock
  },
  {
    path: '/intervention',
    title: '精准干预管理',
    subtitle: '呼吸康复与防护闭环',
    icon: HeartPulse
  },
  {
    path: '/risk',
    title: '职业病风险评估',
    subtitle: '尘肺/慢阻肺分级预警',
    icon: ShieldAlert,
    badge: '18高危',
    badgeType: 'rose'
  },
  {
    path: '/aging',
    title: '多维衰老画像',
    subtitle: '生物年龄与器官评估',
    icon: Sparkles
  },
  {
    path: '/system',
    title: '系统与节点管理',
    subtitle: '矿区医院与权限合规',
    icon: Settings
  },
  {
    path: '/cloud-budget',
    title: '云资源预算',
    subtitle: '服务器、COS 与解析费用',
    icon: Calculator
  }
]

interface TabItem {
  path: string
  title: string
  affix?: boolean
}

const visitedTabs = ref<TabItem[]>([
  { path: '/', title: '矿区数据总览', affix: true }
])

watch(
  () => route.path,
  (newPath) => {
    const title = (route.meta.title as string) || '页面'
    if (!visitedTabs.value.some((t) => t.path === newPath)) {
      visitedTabs.value.push({
        path: newPath,
        title,
        affix: Boolean(route.meta.affix)
      })
    }
  },
  { immediate: true }
)

const currentGroup = computed(() => (route.meta.group as string) || '首页')
const currentTitle = computed(() => (route.meta.title as string) || '矿区数据总览')

function closeTab(tab: TabItem, e: Event) {
  e.stopPropagation()
  if (tab.affix) return
  const idx = visitedTabs.value.findIndex((t) => t.path === tab.path)
  if (idx > -1) {
    visitedTabs.value.splice(idx, 1)
    if (route.path === tab.path) {
      const next = visitedTabs.value[idx - 1] || visitedTabs.value[0]
      router.push(next.path)
    }
  }
}

function toggleMask() {
  privacyMasked.value = !privacyMasked.value
  ElMessage.success(
    privacyMasked.value
      ? '已开启科研隐私脱敏视图（受试者姓名与敏感标识已隐藏）'
      : '已切换回临床实名管理视图'
  )
}

function handleQuickSearch() {
  if (!quickSearch.value.trim()) return
  router.push({ path: '/baseline', query: { q: quickSearch.value.trim() } })
}
</script>

<template>
  <div class="app-shell">
    <div v-if="mobileOpen" class="classic-backdrop" @click="mobileOpen = false"></div>
    <!-- Left Dark Obsidian Sidebar -->
    <aside class="sidebar" :class="{ 'sidebar--collapsed': isCollapsed, 'sidebar--mobile-open': mobileOpen }">
      <div class="brand-box" @click="goNav('/')">
        <div class="brand-logo">
          <!-- Custom Stylized Pulmonary Health SVG Icon -->
          <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="36" height="36" rx="10" fill="url(#lungGrad)" />
            <path
              d="M18 8V18.5M18 14.5C15.8 14.5 14.5 16 13.5 17.5M18 14.5C20.2 14.5 21.5 16 22.5 17.5M15.2 11.5C11.5 12 8.5 16.5 8.5 22.2C8.5 25.4 10.6 27.2 13.2 26.8C15.5 26.4 16.6 24.5 16.6 21.8V15.5C16.6 13.2 16 11.7 15.2 11.5ZM20.8 11.5C24.5 12 27.5 16.5 27.5 22.2C27.5 25.4 25.4 27.2 22.8 26.8C20.5 26.4 19.4 24.5 19.4 21.8V15.5C19.4 13.2 20 11.7 20.8 11.5Z"
              stroke="white"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <defs>
              <linearGradient id="lungGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
                <stop stop-color="#3B82F6" />
                <stop offset="1" stop-color="#06B6D4" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        <div v-if="!isCollapsed" class="brand-text">
          <div class="brand-title">
            {{ activeCohort === 'luan' ? '潞安煤矿队列' : activeCohort === 'laojunying' ? '老军营社区队列' : '健康队列智脑' }}
          </div>
          <div class="brand-sub">COHORT & BIOBANK OS</div>
        </div>
      </div>

      <div v-if="!isCollapsed" class="nav-section-label">核心业务导航</div>

      <nav class="nav-list">
        <button
          v-for="item in navItems"
          :key="item.path"
          class="nav-item"
          :class="{ 'nav-item--active': route.path === item.path }"
          @click="goNav(item.path)"
          :title="isCollapsed ? item.title : ''"
        >
          <div class="nav-icon-wrap">
            <component :is="item.icon" :size="19" />
          </div>
          <div v-if="!isCollapsed" class="nav-text-wrap">
            <span class="nav-title">{{ item.title }}</span>
            <span class="nav-subtitle">{{ item.subtitle }}</span>
          </div>
          <span
            v-if="!isCollapsed && item.badge"
            class="nav-badge"
            :class="`nav-badge--${item.badgeType || 'blue'}`"
          >
            {{ item.badge }}
          </span>
        </button>
      </nav>

      <div v-if="!isCollapsed" class="sidebar-footer">
        <div class="cohort-status-card">
          <div class="status-dot-row">
            <span class="pulse-dot"></span>
            <span class="status-label">多中心数据同步正常</span>
          </div>
          <div class="status-meta">
            {{
              activeCohort === 'luan'
                ? '已接入 5 大核心矿井 · 5 家依托医院'
                : activeCohort === 'laojunying'
                  ? '太原迎泽区老军营 · 3,260人社区队列'
                  : '多中心健康队列 · 实时在线'
            }}
          </div>
        </div>
      </div>
    </aside>

    <!-- Right Workspace Area -->
    <div class="main-container">
      <!-- Top Header -->
      <header class="top-header">
        <div class="header-left">
          <button class="icon-btn" @click="toggleSidebar" title="折叠/展开菜单">
            <PanelLeftOpen v-if="isCollapsed" :size="18" />
            <PanelLeftClose v-else :size="18" />
          </button>
          <div class="breadcrumb">
            <span class="crumb-muted">{{ currentGroup }}</span>
            <span class="crumb-sep">/</span>
            <span class="crumb-active">{{ currentTitle }}</span>
          </div>
        </div>

        <div class="header-right">
          <div class="global-search">
            <Search :size="15" class="search-icon" />
            <input
              v-model="quickSearch"
              type="text"
              placeholder="检索矿工姓名、受试者编码、冻存位置..."
              @keyup.enter="handleQuickSearch"
            />
          </div>

          <ThemeSwitcher />

          <button
            class="privacy-pill"
            :class="{ 'privacy-pill--on': privacyMasked }"
            @click="toggleMask"
          >
            <EyeOff v-if="privacyMasked" :size="15" />
            <Eye v-else :size="15" />
            <span>{{ privacyMasked ? '科研脱敏中' : '实名管理态' }}</span>
          </button>

          <button class="icon-btn notify-btn" title="预警消息">
            <Bell :size="18" />
            <span class="notify-dot"></span>
          </button>

          <div class="user-profile">
            <div class="avatar">雷</div>
            <div class="user-meta">
              <span class="user-name">雷立健</span>
              <span class="user-role">队列研究管理员</span>
            </div>
          </div>
        </div>
      </header>

      <!-- Multi-Tab Bar -->
      <div class="tabs-bar">
        <div
          v-for="tab in visitedTabs"
          :key="tab.path"
          class="tab-pill"
          :class="{ 'tab-pill--active': route.path === tab.path }"
          @click="router.push(tab.path)"
        >
          <span class="tab-dot"></span>
          <span>{{ tab.title }}</span>
          <X
            v-if="!tab.affix"
            :size="13"
            class="tab-close"
            @click="closeTab(tab, $event)"
          />
        </div>
      </div>

      <!-- Router View Content -->
      <main class="page-viewport">
        <router-view v-slot="{ Component }">
          <transition name="fade-slide" mode="out-in">
            <component :is="Component" :key="route.path" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<style scoped>
.app-shell {
  display: flex;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background: var(--bg-canvas);
}

/* Sidebar */
.sidebar {
  width: 256px;
  flex-shrink: 0;
  background: linear-gradient(180deg, var(--sidebar-bg-start) 0%, var(--sidebar-bg-end) 100%);
  color: #e2e8f0;
  display: flex;
  flex-direction: column;
  border-right: 1px solid rgba(255, 255, 255, 0.06);
  transition: width 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 20;
}

.sidebar--collapsed {
  width: 74px;
}

.brand-box {
  height: 68px;
  padding: 0 18px;
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.brand-logo {
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  filter: drop-shadow(0 4px 12px rgba(59, 130, 246, 0.4));
}

.brand-title {
  font-size: 16px;
  font-weight: 700;
  color: #ffffff;
  letter-spacing: 0.3px;
  white-space: nowrap;
}

.brand-sub {
  font-size: 10px;
  font-weight: 600;
  color: #60a5fa;
  letter-spacing: 1px;
  margin-top: 2px;
  white-space: nowrap;
}

.nav-section-label {
  font-size: 11px;
  font-weight: 600;
  color: #64748b;
  padding: 18px 20px 8px;
  letter-spacing: 0.8px;
}

.nav-list {
  flex: 1;
  padding: 8px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  overflow-y: auto;
}

.nav-item {
  width: 100%;
  border: 1px solid transparent;
  background: transparent;
  color: #94a3b8;
  border-radius: 12px;
  padding: 10px 12px;
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  text-align: left;
  transition: all 0.2s ease;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.05);
  color: #f8fafc;
}

.nav-item--active {
  background: linear-gradient(90deg, rgba(37, 99, 235, 0.28) 0%, rgba(6, 182, 212, 0.12) 100%);
  border-color: rgba(59, 130, 246, 0.4);
  color: #ffffff;
  box-shadow: 0 4px 16px rgba(37, 99, 235, 0.18);
}

.nav-icon-wrap {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: rgba(255, 255, 255, 0.04);
  transition: all 0.2s ease;
}

.nav-item--active .nav-icon-wrap {
  background: linear-gradient(135deg, #2563eb, #06b6d4);
  color: #ffffff;
}

.nav-text-wrap {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}

.nav-title {
  font-size: 13.5px;
  font-weight: 600;
  line-height: 1.3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.nav-subtitle {
  font-size: 11px;
  color: #64748b;
  margin-top: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.nav-item--active .nav-subtitle {
  color: #93c5fd;
}

.nav-badge {
  font-size: 10.5px;
  font-weight: 600;
  padding: 2px 7px;
  border-radius: 999px;
  white-space: nowrap;
  flex-shrink: 0;
}

.nav-badge--blue {
  background: rgba(59, 130, 246, 0.2);
  color: #60a5fa;
}

.nav-badge--amber {
  background: rgba(245, 158, 11, 0.2);
  color: #fbbf24;
}

.nav-badge--rose {
  background: rgba(244, 63, 94, 0.22);
  color: #fb7185;
}

.sidebar-footer {
  padding: 14px;
}

.cohort-status-card {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 12px;
  padding: 12px;
}

.status-dot-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pulse-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #10b981;
  box-shadow: 0 0 0 4px rgba(16, 185, 129, 0.2);
}

.status-label {
  font-size: 12px;
  font-weight: 600;
  color: #e2e8f0;
}

.status-meta {
  font-size: 11px;
  color: #64748b;
  margin-top: 4px;
}

/* Main workspace */
.main-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}

.top-header {
  height: 58px;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border-subtle);
  padding: 0 22px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  flex-shrink: 1;
}

.icon-btn {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #475569;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.18s ease;
}

.icon-btn:hover {
  border-color: #cbd5e1;
  background: #f8fafc;
  color: #0f172a;
}

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13.5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.crumb-muted {
  color: #64748b;
}

.crumb-sep {
  color: #cbd5e1;
}

.crumb-active {
  color: #0f172a;
  font-weight: 600;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.global-search {
  width: clamp(150px, 15vw, 240px);
  height: 35px;
  background: #f1f5f9;
  border: 1px solid transparent;
  border-radius: 999px;
  padding: 0 14px;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;
}

.global-search:focus-within {
  background: #ffffff;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.12);
}

.search-icon {
  color: #94a3b8;
  flex-shrink: 0;
}

.global-search input {
  border: none;
  outline: none;
  background: transparent;
  width: 100%;
  font-size: 12.5px;
  color: #0f172a;
}

.privacy-pill {
  height: 34px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #475569;
  font-size: 12px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.privacy-pill--on {
  background: #ecfdf5;
  border-color: #6ee7b7;
  color: #059669;
}

.notify-btn {
  position: relative;
}

.notify-dot {
  position: absolute;
  top: 7px;
  right: 7px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #f43f5e;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-left: 8px;
  border-left: 1px solid #e2e8f0;
}

.avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: linear-gradient(135deg, #2563eb, #06b6d4);
  color: #ffffff;
  font-weight: 700;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.user-meta {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-size: 13px;
  font-weight: 600;
  color: #0f172a;
  line-height: 1.2;
}

.user-role {
  font-size: 11px;
  color: #64748b;
}

/* Tabs Bar */
.tabs-bar {
  height: 40px;
  background: #ffffff;
  border-bottom: 1px solid var(--border-subtle);
  padding: 0 22px;
  display: flex;
  align-items: center;
  gap: 8px;
  overflow-x: auto;
  flex-shrink: 0;
}

.tab-pill {
  height: 28px;
  padding: 0 12px;
  border-radius: 7px;
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.18s ease, color 0.18s ease, border-color 0.18s ease;
}

.tab-pill:hover {
  color: #0f172a;
  border-color: #cbd5e1;
}

.tab-pill--active {
  background: #eff6ff;
  border-color: #93c5fd;
  color: #1d4ed8;
}

.tab-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #cbd5e1;
}

.tab-pill--active .tab-dot {
  background: #2563eb;
}

.tab-close {
  color: #94a3b8;
  border-radius: 4px;
}

.tab-close:hover {
  color: #ef4444;
  background: rgba(239, 68, 68, 0.1);
}

/* Viewport */
.page-viewport {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-gutter: stable;
  padding: 18px 22px 24px;
}

.classic-backdrop {
  display: none;
}

@media (max-width: 1440px) {
  .user-meta {
    display: none;
  }
  .privacy-pill span {
    display: none;
  }
  .privacy-pill {
    padding: 0 10px;
  }
}

@media (max-width: 1240px) {
  .global-search {
    display: none;
  }
}

@media (max-width: 768px) {
  .classic-backdrop {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(15, 23, 42, 0.55);
    z-index: 80;
  }
  .sidebar {
    position: fixed;
    left: 0;
    top: 0;
    bottom: 0;
    width: 250px !important;
    z-index: 90;
    transform: translateX(-105%);
    transition: transform 0.25s ease;
  }
  .sidebar--mobile-open {
    transform: translateX(0);
  }
  .top-header {
    height: auto;
    padding: 8px 12px;
    flex-wrap: wrap;
    gap: 8px;
  }
  .crumb-muted,
  .crumb-sep,
  .global-search,
  .notify-btn,
  .user-profile {
    display: none;
  }
  .header-right {
    width: 100%;
    justify-content: space-between;
    gap: 6px;
  }
  .privacy-pill {
    height: 28px;
    padding: 0 9px;
    font-size: 11px;
  }
  .tabs-bar {
    padding: 0 12px;
    height: 36px;
  }
  .page-viewport {
    padding: 12px 12px 24px;
  }
}
</style>
