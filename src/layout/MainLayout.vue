<script setup lang="ts">
import { computed } from 'vue'
import { theme } from '@/theme'
import ClassicLayout from './ClassicLayout.vue'
import ModernLayout from './ModernLayout.vue'

const layout = computed(() => (theme.value === 'classic' ? ClassicLayout : ModernLayout))
</script>

<template>
  <component :is="layout" />
</template>
