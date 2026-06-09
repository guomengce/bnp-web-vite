<script setup lang="ts">
import trustIcon from '@/assets/imgs/award.png'
import MemberPageShell from '@shared/components/MemberPageShell.vue'
import '@/styles/pages/trust.css'

const entries = [
  { label: '家族传承信托', value: '受托管理中', status: 'Active' },
  { label: '受益人资料', value: '2 位已登记', status: 'Verified' },
  { label: '年度报告', value: '2026 年度', status: 'Available' },
]
</script>

<template>
  <MemberPageShell title="信托">
    <section class="trust-page">
      <div class="trust-title">
        <img :src="trustIcon" alt="信托图标" />
        <h1>信托 <span>Trust</span></h1>
      </div>
      <div class="trust-content">
        <article class="trust-total">
          <span>信托账户总值</span>
          <strong>HK $ ******</strong>
          <small>Trust Overview</small>
        </article>
        <article class="trust-list">
          <div v-for="entry in entries" :key="entry.label">
            <p>
              <strong>{{ entry.label }}</strong
              ><span>{{ entry.value }}</span>
            </p>
            <small>{{ entry.status }}</small>
          </div>
        </article>
      </div>
    </section>
  </MemberPageShell>
</template>
