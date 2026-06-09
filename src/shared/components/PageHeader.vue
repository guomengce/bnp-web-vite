<template>
  <header class="flex items-center justify-between mb-6">
    <div>
      <div v-if="subtitle" class="text-sm font-medium text-primary mb-1">{{ subtitle }}</div>
      <h1 class="text-2xl font-bold text-text">{{ title }}</h1>
      <p v-if="description" class="text-sm text-text-muted mt-1">{{ description }}</p>
    </div>
    <div class="flex items-center gap-3">
      <slot name="actions" />
    </div>
  </header>
</template>

<script setup lang="ts">
interface Props {
  title: string;
  subtitle?: string;
  description?: string;
}

defineProps<Props>();
</script>