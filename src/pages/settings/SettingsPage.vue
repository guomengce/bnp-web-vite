<script setup lang="ts">
import { User } from '@element-plus/icons-vue'
import { ref } from 'vue'
import MemberPageShell from '@shared/components/MemberPageShell.vue'
import '@/styles/pages/settings.css'

const menus = [
  { title: '昵称', english: 'Nickname', value: 'gmc1' },
  { title: '修改密码', english: 'Change Password', value: '已启用安全密码' },
  { title: '更换邮箱', english: 'Change Email', value: '974838776@qq.com' },
  { title: '双因素身份认证', english: '2FA Setting', value: '已启用' },
  { title: '登录历史', english: 'Login Log', value: '最近登录：2026-05-25' },
]
const selected = ref(menus[0])
</script>

<template>
  <MemberPageShell title="设定">
    <section class="settings-page">
      <nav class="settings-nav" aria-label="账户设置">
        <button
          v-for="menu in menus"
          :key="menu.title"
          type="button"
          :class="{ 'is-active': menu === selected }"
          @click="selected = menu"
        >
          <strong>{{ menu.title }}</strong>
          <span>{{ menu.english }}</span>
        </button>
      </nav>
      <article class="settings-detail">
        <header>
          <User />
          <h1>{{ selected.title }}</h1>
        </header>
        <p>{{ selected.value }}</p>
      </article>
    </section>
  </MemberPageShell>
</template>
