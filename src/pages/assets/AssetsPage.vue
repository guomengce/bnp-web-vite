<script setup lang="ts">
import { Hide, View } from '@element-plus/icons-vue'
import { ref } from 'vue'
import MemberPageShell from '@shared/components/MemberPageShell.vue'
import '@/styles/pages/assets.css'

const balanceVisible = ref(false)
const currencies = [
  { symbol: 'HKD', value: '******' },
  { symbol: 'USD', value: '******' },
  { symbol: 'GOLD', value: '******' },
  { symbol: 'USDT', value: '******' },
]
const rates = [
  { pair: 'HKD-USD', rate: '7.856', currency: 'HKD' },
  { pair: 'USD-HKD', rate: '7.809', currency: 'USD' },
]
</script>

<template>
  <MemberPageShell title="资产">
    <section class="assets-page">
      <article class="assets-balance">
        <div class="assets-total">
          <h1>余额总值(港币)<span>Total Balance(HKD)</span></h1>
          <button
            type="button"
            :aria-label="balanceVisible ? '隐藏余额' : '显示余额'"
            @click="balanceVisible = !balanceVisible"
          >
            <component :is="balanceVisible ? View : Hide" />
          </button>
          <strong>HK ${{ balanceVisible ? '3,862,500.00' : '******' }}</strong>
        </div>
        <div class="assets-currencies">
          <div v-for="currency in currencies" :key="currency.symbol">
            <span>{{ currency.symbol }}</span>
            <strong>{{ currency.value }}</strong>
          </div>
        </div>
      </article>

      <div class="asset-detail-layout">
        <nav class="asset-actions" aria-label="资产操作">
          <button type="button">提取指示</button>
          <button type="button">增值指示</button>
          <button type="button">转换指示</button>
        </nav>
        <article class="rate-card">
          <h2>常日参考汇率</h2>
          <div class="rate-grid">
            <div v-for="rate in rates" :key="rate.pair" class="rate-column">
              <strong>{{ rate.currency }}</strong>
              <p>
                <span>{{ rate.pair }}</span
                ><span>{{ rate.rate }}</span>
              </p>
            </div>
          </div>
          <p class="rate-note">此为参考价，即时汇率请向客服查询。</p>
        </article>
      </div>
    </section>
  </MemberPageShell>
</template>
