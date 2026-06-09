<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Hide, View } from '@element-plus/icons-vue'
import assetIcon from '@/assets/imgs/change.png'
import creditCardIcon from '@/assets/imgs/card.png'
import recordsIcon from '@/assets/imgs/record.png'
import servicesIcon from '@/assets/imgs/service.png'
import settingsIcon from '@/assets/imgs/set.png'
import trustIcon from '@/assets/imgs/award.png'
import PortalHeader from '@shared/components/PortalHeader.vue'
import { getAssetOverview, getUserInfo } from '@services/home'
import { useAppRouter } from '@app/router'
import { useSessionStore } from '@stores/session'
import type { Asset, UserInfo } from '@/types/common'
import '@/styles/pages/home.css'

type PortalEntry = {
  path: string
  label: string
  englishLabel: string
  icon: string
}

const actions: PortalEntry[] = [
  { path: '/trust', label: '信托', englishLabel: 'Trust', icon: trustIcon },
  { path: '/services', label: '服务', englishLabel: 'Services', icon: servicesIcon },
  { path: '/credit-card', label: '信用卡', englishLabel: 'Credit Card', icon: creditCardIcon },
  { path: '/assets', label: '资产', englishLabel: 'Asset', icon: assetIcon },
  { path: '/records', label: '交易记录', englishLabel: 'Records', icon: recordsIcon },
  { path: '/settings', label: '设定', englishLabel: 'Settings', icon: settingsIcon },
]

const router = useAppRouter()
const session = useSessionStore()
const user = ref<UserInfo | null>(null)
const assets = ref<Asset[]>([])
const balanceVisible = ref(false)

onMounted(async () => {
  const [profile, accountOverview] = await Promise.all([getUserInfo(), getAssetOverview()])
  user.value = profile
  assets.value = accountOverview.assetList
})

const logout = () => {
  session.logout()
  router.replace('/login')
}
</script>

<template>
  <main class="portal-page home-page">
    <PortalHeader mode="home" @logout="logout" />

    <div class="portal-surface home-surface">
      <section class="home-content" aria-label="账户概览">
        <div class="balance-overview">
          <article class="primary-account">
            <div class="identity">
              <strong>{{ user?.nickname ?? 'gmc1' }}</strong>
              <span>{{ user?.email ?? '974838776@qq.com' }}</span>
            </div>
            <div class="total-balance">
              <button
                class="visibility-button"
                type="button"
                :aria-label="balanceVisible ? '隐藏余额' : '显示余额'"
                @click="balanceVisible = !balanceVisible"
              >
                <component :is="balanceVisible ? View : Hide" />
              </button>
              <h1>余额总值 <span class="total-balance-english">Total Balance</span></h1>
              <strong>HK ${{ balanceVisible ? '3,862,500.00' : '******' }}</strong>
              <small>仅供参考。实际金额可能因汇率变动</small>
            </div>
          </article>

          <div class="currency-grid">
            <article v-for="asset in assets" :key="asset.symbol" class="currency-card">
              <strong>{{ balanceVisible ? asset.use_amount.toLocaleString() : '******' }}</strong>
              <span>{{ asset.symbol }}</span>
            </article>
            <template v-if="!assets.length">
              <article
                v-for="symbol in ['HKD', 'USD', 'GOLD', 'USDT']"
                :key="symbol"
                class="currency-card"
              >
                <strong>******</strong>
                <span>{{ symbol }}</span>
              </article>
            </template>
          </div>
        </div>

        <nav class="service-grid" aria-label="服务功能">
          <button
            v-for="action in actions"
            :key="action.englishLabel"
            class="service-tile"
            type="button"
            @click="router.push(action.path)"
          >
            <img :src="action.icon" :alt="`${action.label}图标`" />
            <strong>{{ action.label }}</strong>
            <span>{{ action.englishLabel }}</span>
          </button>
        </nav>

        <footer class="portal-footer">BNP Privilege Trust Limited. All right reserved.</footer>
      </section>
    </div>
  </main>
</template>
