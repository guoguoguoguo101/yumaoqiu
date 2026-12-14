<script setup lang="ts">
import { ref, computed, provide } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  LayoutGrid, Database, DatabaseZap, ClipboardCheck, CalendarClock, HeartPulse, ShieldAlert, Sparkles, Settings, Calculator,
  FileBarChart2, Award,
  Search, Bell, EyeOff, Eye, Menu, X
} from 'lucide-vue-next'
import { ElMessage } from 'element-plus'
import ThemeSwitcher from '@/components/ThemeSwitcher.vue'
import { activeCohort } from '@/cohort'
import { theme } from '@/theme'

const route = useRoute()
const router = useRouter()
const privacyMasked = ref(false)
const quickSearch = ref('')
const mobileNavOpen = ref(false)
provide('privacyMasked', privacyMasked)

const navItems = [
  { path: '/', title: '数据地图', icon: LayoutGrid },
  { path: '/exam-summary', title: '体检汇总', icon: FileBarChart2 },
  { path: '/achievements', title: '科研成果', icon: Award },
  { path: '/data-hub', title: '接入提取', icon: DatabaseZap },
  { path: '/baseline', title: '样本基线', icon: Database },
  { path: '/questionnaire', title: '问卷处理', icon: ClipboardCheck, badge: 3 },
  { path: '/followup', title: '随访管理', icon: CalendarClock },
  { path: '/intervention', title: '干预管理', icon: HeartPulse },
  { path: '/risk', title: '风险评估', icon: ShieldAlert, badge: 18 },
  { path: '/aging', title: '衰老画像', icon: Sparkles },
  { path: '/cloud-budget', title: '云资源预算', icon: Calculator }
]

const pageTitle = computed(() => (route.meta.title as string) || '')
const orgName = computed(() =>
  activeCohort.value === 'luan'
    ? '潞安煤矿队列'
    : activeCohort.value === 'laojunying'
      ? '老军营社区队列'
      : '人群健康队列平台'
)

function navigateTo(path: string) {
  router.push(path)
  mobileNavOpen.value = false
}

function toggleMask() {
  privacyMasked.value = !privacyMasked.value
  ElMessage({ message: privacyMasked.value ? '已开启脱敏视图' : '已切换为实名视图', type: 'success' })
}
function handleQuickSearch() {
  if (quickSearch.value.trim()) {
    router.push({ path: '/baseline', query: { q: quickSearch.value.trim() } })
    mobileNavOpen.value = false
  }
}
</script>

<template>
  <div class="shell">
    <div v-if="mobileNavOpen" class="mobile-backdrop" @click="mobileNavOpen = false"></div>

    <aside class="rail" :class="{ 'rail--open': mobileNavOpen }">
      <div class="rail-top">
        <div class="logo" @click="navigateTo('/')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 4v8M12 9c-1.6 0-2.6 1-3.3 2M12 9c1.6 0 2.6 1 3.3 2M9.8 6.2C7 6.6 4.8 10 4.8 14.2c0 2.4 1.6 3.7 3.5 3.4 1.7-.3 2.5-1.7 2.5-3.7V9.2c0-1.7-.4-2.8-1-3zM14.2 6.2c2.8.4 5 3.8 5 8 0 2.4-1.6 3.7-3.5 3.4-1.7-.3-2.5-1.7-2.5-3.7V9.2c0-1.7.4-2.8 1-3z" />
          </svg>
        </div>
        <span class="mobile-brand">{{ orgName }}</span>
        <button class="mobile-close" @click="mobileNavOpen = false">
          <X :size="18" />
        </button>
      </div>

      <nav class="rail-nav">
        <button
          v-for="item in navItems"
          :key="item.path"
          class="rail-item"
          :class="{ active: route.path === item.path }"
          @click="navigateTo(item.path)"
        >
          <component :is="item.icon" :size="19" :stroke-width="1.8" />
          <span class="rail-label">{{ item.title }}</span>
          <i v-if="item.badge" class="rail-dot"></i>
        </button>
      </nav>

      <button class="rail-item" :class="{ active: route.path === '/system' }" @click="navigateTo('/system')">
        <Settings :size="19" :stroke-width="1.8" />
        <span class="rail-label">系统</span>
      </button>
    </aside>

    <div class="main">
      <header class="topbar">
        <div class="crumbs-row">
          <button class="mobile-menu-btn" @click="mobileNavOpen = true" aria-label="打开菜单">
            <Menu :size="19" />
          </button>
          <div class="crumbs">
            <span class="org">{{ orgName }}</span>
            <span class="sep">/</span>
            <span class="cur">{{ pageTitle }}</span>
          </div>
        </div>

        <div class="top-actions">
          <label class="search">
            <Search :size="15" :stroke-width="1.8" />
            <input v-model="quickSearch" placeholder="搜索受试者、编码、样本位置" @keyup.enter="handleQuickSearch" />
            <kbd>↵</kbd>
          </label>
          <ThemeSwitcher />
          <button class="chip" :class="{ on: privacyMasked }" @click="toggleMask">
            <EyeOff v-if="privacyMasked" :size="14" />
            <Eye v-else :size="14" />
            <span>{{ privacyMasked ? '脱敏' : '实名' }}</span>
          </button>
          <button class="icon-btn hide-sm"><Bell :size="17" :stroke-width="1.8" /><i></i></button>
          <div class="me hide-xs">
            <div class="avatar">雷</div>
            <div class="me-text"><b>雷立健</b><span>队列管理员</span></div>
          </div>
        </div>
      </header>

      <main class="viewport">
        <router-view v-slot="{ Component }">
          <transition name="fade-slide" mode="out-in">
            <component :is="Component" :key="`${route.path}-${theme}`" />
          </transition>
        </router-view>
      </main>
    </div>
  </div>
</template>

<style scoped>
.shell { display: flex; height: 100vh; height: 100dvh; overflow: hidden; }
.mobile-backdrop { display: none; }
.mobile-brand, .mobile-close, .mobile-menu-btn { display: none; }

.rail {
  width: 84px; flex-shrink: 0; padding: 16px 10px;
  display: flex; flex-direction: column; align-items: center; gap: 8px;
  border-right: 1px solid var(--line); background: var(--rail-bg); backdrop-filter: var(--blur);
  z-index: 60;
}
.rail-top { display: flex; align-items: center; justify-content: center; width: 100%; margin-bottom: 18px; }
.logo {
  width: 42px; height: 42px; border-radius: 13px; background: var(--btn-bg); color: var(--btn-ink);
  display: grid; place-items: center; cursor: pointer; flex-shrink: 0;
}
.logo svg { width: 22px; height: 22px; }
.rail-nav { flex: 1; display: flex; flex-direction: column; gap: 4px; width: 100%; overflow-y: auto; }
.rail-item {
  position: relative; width: 100%; border: none; background: transparent; cursor: pointer;
  padding: 10px 0 8px; border-radius: 12px; color: var(--ink-3);
  display: flex; flex-direction: column; align-items: center; gap: 5px; transition: all .15s;
}
.rail-item:hover { color: var(--ink); background: var(--hover); }
.rail-item.active { color: var(--ink); background: var(--surface); box-shadow: 0 0 0 1px var(--line), 0 2px 6px -2px rgba(0,0,0,.08); }
.rail-label { font-size: 11px; font-weight: 500; letter-spacing: .02em; }
.rail-dot { position: absolute; top: 9px; right: 20px; width: 6px; height: 6px; border-radius: 50%; background: var(--danger); }

.main { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.topbar {
  min-height: 64px; padding: 8px 28px; flex-shrink: 0;
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
}
.crumbs-row { display: flex; align-items: center; gap: 10px; min-width: 0; }
.crumbs { display: flex; gap: 8px; font-size: 13px; white-space: nowrap; }
.org { color: var(--ink-3); }
.sep { color: var(--ink-4); }
.cur { color: var(--ink); font-weight: 600; }

.top-actions { display: flex; align-items: center; gap: 10px; flex-wrap: nowrap; flex-shrink: 0; }
.search {
  width: clamp(145px, 15vw, 230px); height: 36px; padding: 0 10px 0 12px; border-radius: 11px;
  background: var(--surface); border: 1px solid var(--line); color: var(--ink-4); backdrop-filter: var(--blur);
  display: flex; align-items: center; gap: 8px; transition: border-color .15s;
}
.search:focus-within { border-color: var(--ink-3); }
.search input { flex: 1; border: none; outline: none; background: none; font-size: 13px; color: var(--ink); min-width: 0; }
.search kbd { font-family: inherit; font-size: 11px; padding: 1px 6px; border-radius: 6px; background: var(--surface-2); color: var(--ink-3); }
.chip {
  height: 34px; padding: 0 11px; border-radius: 10px; border: 1px solid var(--line); background: var(--surface);
  font-size: 12px; font-weight: 500; color: var(--ink-2); backdrop-filter: var(--blur); display: flex; align-items: center; gap: 5px; cursor: pointer; white-space: nowrap;
}
.chip.on { background: var(--accent-soft); border-color: transparent; color: var(--accent-ink); }
.icon-btn {
  position: relative; width: 36px; height: 36px; border-radius: 11px; border: 1px solid var(--line);
  background: var(--surface); color: var(--ink-2); backdrop-filter: var(--blur); display: grid; place-items: center; cursor: pointer;
}
.icon-btn i { position: absolute; top: 8px; right: 9px; width: 6px; height: 6px; border-radius: 50%; background: var(--danger); }
.me { display: flex; align-items: center; gap: 10px; margin-left: 4px; }
.avatar { width: 32px; height: 32px; border-radius: 50%; background: var(--accent-soft); color: var(--accent-ink); font-weight: 600; display: grid; place-items: center; font-size: 13px; }
.me-text { display: flex; flex-direction: column; line-height: 1.25; }
.me-text b { font-size: 13px; font-weight: 600; }
.me-text span { font-size: 11px; color: var(--ink-3); }

.viewport { flex: 1; overflow-y: auto; overflow-x: hidden; scrollbar-gutter: stable; padding: 4px 28px 28px; }

@media (max-width: 1360px) {
  .me-text { display: none; }
  .search kbd { display: none; }
}

@media (max-width: 1180px) {
  .search { display: none; }
}

@media (max-width: 768px) {
  .mobile-backdrop {
    display: block; position: fixed; inset: 0; background: rgba(0, 0, 0, 0.45);
    backdrop-filter: blur(3px); z-index: 55;
  }
  .rail {
    position: fixed; left: 0; top: 0; bottom: 0; width: 230px; padding: 16px 14px;
    align-items: stretch; background: var(--bg);
    transform: translateX(-105%); transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    box-shadow: 12px 0 32px rgba(0, 0, 0, 0.22);
  }
  .rail--open { transform: translateX(0); }
  .rail-top { justify-content: space-between; margin-bottom: 12px; gap: 10px; }
  .logo { width: 34px; height: 34px; border-radius: 10px; }
  .mobile-brand { display: block; flex: 1; font-size: 14px; font-weight: 700; color: var(--ink); }
  .mobile-close {
    display: grid; place-items: center; width: 32px; height: 32px; border-radius: 8px;
    border: 1px solid var(--line); background: var(--surface); color: var(--ink-2);
  }
  .rail-item {
    flex-direction: row; justify-content: flex-start; gap: 12px; padding: 11px 12px;
  }
  .rail-label { font-size: 13.5px; }
  .rail-dot { position: static; margin-left: auto; }

  .mobile-menu-btn {
    display: grid; place-items: center; width: 34px; height: 34px; border-radius: 10px;
    border: 1px solid var(--line); background: var(--surface); color: var(--ink); flex-shrink: 0;
  }
  .topbar {
    padding: 8px 12px; min-height: auto; flex-wrap: wrap; gap: 8px;
    border-bottom: 1px solid var(--line);
  }
  .org, .sep, .search, .hide-sm, .hide-xs { display: none; }
  .cur { font-size: 15px; }
  .top-actions {
    width: 100%; justify-content: space-between; gap: 6px; flex-wrap: nowrap;
  }
  .chip { height: 30px; padding: 0 9px; font-size: 11.5px; }
  .viewport { padding: 12px 12px 24px; }
}
</style>
