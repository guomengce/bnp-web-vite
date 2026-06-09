<script setup lang="ts">
import { ArrowRight } from '@element-plus/icons-vue'
import PortalHeader from './PortalHeader.vue'
import { useAppRouter } from '@app/router'
import { useSessionStore } from '@stores/session'
import '@/styles/components/member-page-shell.css'

defineProps<{
  title: string
}>()

const router = useAppRouter()
const session = useSessionStore()

const logout = () => {
  session.logout()
  router.replace('/login')
}
</script>

<template>
  <main class="portal-page member-page">
    <PortalHeader mode="home" @logout="logout" />
    <div class="portal-surface member-surface">
      <nav class="member-breadcrumb" aria-label="面包屑">
        <button type="button" @click="router.push('/')">主页</button>
        <ArrowRight />
        <span>{{ title }}</span>
      </nav>
      <slot />
    </div>
  </main>
</template>
