<script setup lang="ts">
import { theme, THEMES } from '@/theme'
import { Palette } from 'lucide-vue-next'
</script>

<template>
  <div class="theme-bar" role="radiogroup" aria-label="切换主题风格">
    <span class="theme-icon" title="切换界面主题">
      <Palette :size="14" :stroke-width="2" />
    </span>
    <button
      v-for="t in THEMES"
      :key="t.value"
      class="theme-pill"
      :class="{ active: theme === t.value }"
      :title="t.desc"
      @click="theme = t.value"
    >
      <span class="swatch-dot" :style="{ background: t.swatch[1] }"></span>
      <span>{{ t.label }}</span>
    </button>
  </div>
</template>

<style scoped>
.theme-bar {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 3px 5px;
  border-radius: 12px;
  border: 1px solid var(--line, #e2e8f0);
  background: var(--surface, #ffffff);
  backdrop-filter: var(--blur, none);
  -webkit-backdrop-filter: var(--blur, none);
  max-width: 100%;
  overflow-x: auto;
}

.theme-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 5px;
  color: var(--ink-3, #64748b);
  flex-shrink: 0;
}

.theme-pill {
  height: 28px;
  padding: 0 10px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  color: var(--ink-3, #64748b);
  font-size: 12px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  transition: all 0.18s ease;
}

.theme-pill:hover {
  color: var(--ink, #0f172a);
  background: var(--hover, rgba(0, 0, 0, 0.04));
}

.theme-pill.active {
  background: var(--accent-soft, #eff6ff);
  border-color: var(--line-strong, #cbd5e1);
  color: var(--accent-ink, #1d4ed8);
  font-weight: 600;
}

.swatch-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex-shrink: 0;
  box-shadow: 0 0 0 1px rgba(127, 127, 127, 0.3);
}

@media (max-width: 768px) {
  .theme-bar {
    padding: 2px 3px;
    border-radius: 10px;
    gap: 2px;
  }
  .theme-icon {
    display: none;
  }
  .theme-pill {
    height: 26px;
    padding: 0 7px;
    font-size: 11px;
    gap: 4px;
  }
  .swatch-dot {
    width: 6px;
    height: 6px;
  }
}
</style>
