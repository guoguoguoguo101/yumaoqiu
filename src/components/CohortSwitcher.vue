<script setup lang="ts">
import { activeCohort, COHORT_OPTIONS } from '@/cohort'
import { Layers } from 'lucide-vue-next'
</script>

<template>
  <div class="cohort-switcher" role="group" aria-label="队列切换">
    <span class="cs-icon" title="切换展示队列">
      <Layers :size="14" />
    </span>
    <button
      v-for="opt in COHORT_OPTIONS"
      :key="opt.value"
      type="button"
      class="cs-btn"
      :class="{ active: activeCohort === opt.value }"
      :title="opt.desc"
      @click="activeCohort = opt.value"
    >
      {{ opt.label }}
    </button>
  </div>
</template>

<style scoped>
.cohort-switcher {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border-radius: 11px;
  background: var(--surface-2, #f1f5f9);
  border: 1px solid var(--line, #e2e8f0);
}

.cs-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 6px 0 8px;
  color: var(--ink-3, #64748b);
}

.cs-btn {
  border: none;
  background: transparent;
  cursor: pointer;
  padding: 5px 11px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-3, #64748b);
  white-space: nowrap;
  transition: background-color 0.16s ease, color 0.16s ease, box-shadow 0.16s ease;
}

.cs-btn:hover {
  color: var(--ink, #0f172a);
}

.cs-btn.active {
  background: var(--surface, #ffffff);
  color: var(--accent-ink, #1d4ed8);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08), 0 0 0 1px var(--line, #e2e8f0);
}

@media (max-width: 768px) {
  .cs-icon {
    display: none;
  }
  .cs-btn {
    padding: 4px 8px;
    font-size: 11.5px;
  }
}
</style>
