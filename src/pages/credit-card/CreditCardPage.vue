<script setup lang="ts">
import { ChatDotRound } from '@element-plus/icons-vue'
import MemberPageShell from '@shared/components/MemberPageShell.vue'
import '@/styles/pages/credit-card.css'
</script>

<template>
  <MemberPageShell title="信用卡">
    <section class="credit-card-page">
      <h1>信用卡</h1>
      <div class="credit-card-contact">
        <p>请联络您的专属客服</p>
        <ChatDotRound />
      </div>
    </section>
  </MemberPageShell>
</template>
