<script setup lang="ts">
import { useAppRouter } from '@app/router'
import { useThemeStore } from '@stores/theme'

const router = useAppRouter()
const theme = useThemeStore()
</script>

<template>
  <div class="app-shell" :data-theme="theme.state.theme">
    <component :is="router.currentRoute.value.component" />
  </div>
</template>
