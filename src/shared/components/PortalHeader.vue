<script setup lang="ts">
import { BellFilled, SwitchButton, User } from '@element-plus/icons-vue'
import authenticatedLogo from '@/assets/logo1.png'
import loginLogo from '@/assets/logo.png'
import '@/styles/components/portal-header.css'

withDefaults(
  defineProps<{
    mode?: 'login' | 'home'
  }>(),
  {
    mode: 'login',
  },
)

const emit = defineEmits<{
  logout: []
}>()
</script>

<template>
  <header class="portal-header">
    <img
      class="portal-logo"
      :class="{ 'portal-logo-home': mode === 'home' }"
      :src="mode === 'login' ? loginLogo : authenticatedLogo"
      :alt="mode === 'login' ? 'Braemar Propitious Privilege' : 'BNP Privilege'"
    />

    <p v-if="mode === 'login'" class="header-copyright">
      BNP Privilege Trust Limited. All right reserved.
    </p>

    <nav v-else class="account-actions" aria-label="账户操作">
      <button class="account-action" type="button">
        <User />
        <span>我的账户<small>My Account</small></span>
      </button>
      <button class="account-action" type="button">
        <BellFilled />
        <span>通知<small>Message</small></span>
      </button>
      <button class="account-action" type="button" @click="emit('logout')">
        <SwitchButton />
        <span>登出<small>Log Out</small></span>
      </button>
    </nav>
  </header>
</template>
