<script setup lang="ts">
import { ExternalLink } from 'lucide-vue-next'
</script>

<template>
  <section class="budget-view" aria-label="云资源预算">
    <div class="budget-toolbar">
      <div>
        <strong>腾讯云部署与 PDF 解析预算</strong>
        <span>调整配置后，费用明细会在下方实时更新</span>
      </div>
      <a href="/tencent-cloud-budget.html" target="_blank" rel="noopener noreferrer">
        独立打开
        <ExternalLink :size="15" />
      </a>
    </div>

    <iframe
      class="budget-frame"
      src="/tencent-cloud-budget.html?embed=1"
      title="腾讯云部署与 PDF 解析预算报价单"
    />
  </section>
</template>

<style scoped>
.budget-view {
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: calc(100vh - 142px);
  height: calc(100dvh - 142px);
  min-height: 420px;
  min-width: 0;
}

.budget-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-shrink: 0;
}

.budget-toolbar > div {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.budget-toolbar strong {
  font-size: 15px;
  line-height: 1.4;
}

.budget-toolbar span {
  font-size: 12px;
  color: #64748b;
}

.budget-toolbar a {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  padding: 8px 12px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background: #fff;
  color: #0052d9;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
}

.budget-toolbar a:hover {
  border-color: #0052d9;
  background: #ecf2fe;
}

.budget-frame {
  display: block;
  width: 100%;
  flex: 1;
  min-height: 0;
  border: 1px solid #dbe3ee;
  border-radius: 12px;
  background: #f3f6fa;
}

@media (max-width: 680px) {
  .budget-view {
    height: calc(100vh - 126px);
    height: calc(100dvh - 126px);
  }

  .budget-toolbar span {
    display: none;
  }
}
</style>
