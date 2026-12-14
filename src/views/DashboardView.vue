<script setup lang="ts">
import { computed } from 'vue'
import { theme } from '@/theme'
import ClassicDashboard from './dashboard/ClassicDashboard.vue'
import ModernDashboard from './dashboard/ModernDashboard.vue'
import ScreenDashboard from './dashboard/ScreenDashboard.vue'

const view = computed(() =>
  theme.value === 'classic' ? ClassicDashboard : theme.value === 'dark' ? ScreenDashboard : ModernDashboard
)
</script>

<template>
  <component :is="view" :key="theme" />
</template>
