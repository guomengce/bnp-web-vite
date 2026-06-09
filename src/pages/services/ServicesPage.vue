<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElLoading } from 'element-plus'
import MemberPageShell from '@shared/components/MemberPageShell.vue'
import '@/styles/pages/services.css'

interface TabItem {
  id: number
  name: string
  sort: number
  is_show: number
  created_at: string
  updated_at: string
}

interface ServiceItem {
  id: number
  type: number
  cover: string
  title: string
  title_en: string
  link: string
  created_at: string
}

interface PaginationData {
  current_page: number
  data: ServiceItem[]
  first_page_url: string
  from: number
  last_page: number
  last_page_url: string
  next_page_url: string | null
  path: string
  per_page: number
  prev_page_url: string | null
  to: number
  total: number
}

const tabs = ref<TabItem[]>([])
const services = ref<Record<number, PaginationData>>({})
const activeTabId = ref<number>(0)
const currentPage = ref(1)
const pageSize = 4
const isLoading = ref(false)

const sortedTabs = computed(() => {
  return [...tabs.value]
    .filter(tab => tab.is_show === 1)
    .sort((a, b) => a.sort - b.sort)
})

const currentServiceData = computed(() => {
  return services.value[activeTabId.value]
})

const paginatedServices = computed(() => {
  const data = currentServiceData.value?.data || []
  const start = (currentPage.value - 1) * pageSize
  const end = start + pageSize
  return data.slice(start, end)
})

const totalPages = computed(() => {
  const total = currentServiceData.value?.total || 0
  return Math.ceil(total / pageSize)
})

const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--
  }
}

const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++
  }
}

const goToPage = (page: number) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
  }
}

const serviceStoryRef = ref<HTMLElement | null>(null)

const handleTabChange = (tabId: number) => {
  let loadingInstance = null
  if (serviceStoryRef.value) {
    loadingInstance = ElLoading.service({
      target: serviceStoryRef.value,
      text: '加载中...',
      background: 'rgba(255, 255, 255, 0.8)'
    })
  }
  
  activeTabId.value = tabId
  currentPage.value = 1
  
  setTimeout(() => {
    if (loadingInstance) {
      loadingInstance.close()
    }
  }, 300)
}

const mockTabs: TabItem[] = [
  { id: 5, name: '公司背景', sort: 3, is_show: 1, created_at: '2025-07-23 10:51:09', updated_at: '2025-11-11 17:08:38' },
  { id: 2, name: '公司秘书服务', sort: 2, is_show: 1, created_at: '2025-05-14 11:10:18', updated_at: '2025-11-11 17:08:39' },
  { id: 1, name: '移民服务', sort: 1, is_show: 1, created_at: '2025-05-14 11:09:46', updated_at: '2025-11-11 17:08:40' },
  { id: 8, name: '投资', sort: 0, is_show: 1, created_at: '2026-05-29 14:32:50', updated_at: '2026-05-29 15:16:49' },
]

const mockServices: Record<number, PaginationData> = {
  5: {
    current_page: 1,
    data: [
      { id: 13, type: 0, cover: '', title: '服务承诺与行业影响', title_en: '', link: '', created_at: '2025-08-20 15:17:39' },
      { id: 12, type: 0, cover: '', title: '专业团队与核心价值', title_en: '', link: '', created_at: '2025-08-20 15:17:22' },
      { id: 11, type: 0, cover: '', title: '公司历史与里程碑', title_en: '', link: '', created_at: '2025-08-20 15:16:57' },
      { id: 10, type: 0, cover: '', title: '我们的使命与愿景', title_en: '', link: '', created_at: '2025-07-23 10:52:53' },
      { id: 9, type: 0, cover: '', title: '企业文化与价值观', title_en: '', link: '', created_at: '2025-07-23 10:52:53' },
    ],
    first_page_url: '',
    from: 1,
    last_page: 2,
    last_page_url: '',
    next_page_url: null,
    path: '',
    per_page: 5,
    prev_page_url: null,
    to: 5,
    total: 5,
  },
  2: {
    current_page: 1,
    data: [
      { id: 8, type: 0, cover: '', title: '公司注册与维护', title_en: '', link: '', created_at: '2025-07-23 10:52:53' },
      { id: 7, type: 0, cover: '', title: '法定文件管理', title_en: '', link: '', created_at: '2025-07-23 10:52:53' },
      { id: 6, type: 0, cover: '', title: '董事及股东服务', title_en: '', link: '', created_at: '2025-07-23 10:52:53' },
      { id: 5, type: 0, cover: '', title: '周年申报支援', title_en: '', link: '', created_at: '2025-07-23 10:52:53' },
      { id: 4, type: 0, cover: '', title: '税务筹划咨询', title_en: '', link: '', created_at: '2025-07-23 10:52:53' },
    ],
    first_page_url: '',
    from: 1,
    last_page: 2,
    last_page_url: '',
    next_page_url: null,
    path: '',
    per_page: 5,
    prev_page_url: null,
    to: 5,
    total: 5,
  },
  1: {
    current_page: 1,
    data: [
      { id: 3, type: 0, cover: '', title: '身份规划咨询', title_en: '', link: '', created_at: '2025-07-23 10:52:53' },
      { id: 2, type: 0, cover: '', title: '申请文件准备', title_en: '', link: '', created_at: '2025-07-23 10:52:53' },
      { id: 1, type: 0, cover: '', title: '进度跟进服务', title_en: '', link: '', created_at: '2025-07-23 10:52:53' },
      { id: 0, type: 0, cover: '', title: '落地安居协助', title_en: '', link: '', created_at: '2025-07-23 10:52:53' },
      { id: -1, type: 0, cover: '', title: '海外教育规划', title_en: '', link: '', created_at: '2025-07-23 10:52:53' },
    ],
    first_page_url: '',
    from: 1,
    last_page: 2,
    last_page_url: '',
    next_page_url: null,
    path: '',
    per_page: 5,
    prev_page_url: null,
    to: 5,
    total: 5,
  },
  8: {
    current_page: 1,
    data: [
      { id: 20, type: 1, cover: '', title: '百度', title_en: 'baidu', link: '', created_at: '2025-07-23 10:52:53' },
      { id: 21, type: 1, cover: '', title: '綠聯國際銀行綠聯國際銀行', title_en: 'Green Link Digital BankGreen ...', link: '', created_at: '2025-07-23 10:52:53' },
      { id: 22, type: 1, cover: '', title: '凱銀證券', title_en: 'Kai Yin Securities Lim...', link: '', created_at: '2025-07-23 10:52:53' },
      { id: 23, type: 1, cover: '', title: '1425', title_en: '272', link: '', created_at: '2025-07-23 10:52:53' },
      { id: 24, type: 1, cover: '', title: '55', title_en: '55', link: '', created_at: '2025-07-23 10:52:53' },
      { id: 25, type: 1, cover: '', title: '2', title_en: '2', link: '', created_at: '2025-07-23 10:52:53' },
    ],
    first_page_url: '',
    from: 1,
    last_page: 2,
    last_page_url: '',
    next_page_url: null,
    path: '',
    per_page: 6,
    prev_page_url: null,
    to: 6,
    total: 6,
  },
}

const initData = () => {
  isLoading.value = true
  setTimeout(() => {
    tabs.value = mockTabs
    services.value = mockServices
    if (sortedTabs.value.length > 0) {
      activeTabId.value = sortedTabs.value[0].id
    }
    isLoading.value = false
  }, 300)
}

onMounted(() => {
  initData()
})
</script>

<template>
  <MemberPageShell title="服务">
    <section class="services-page">
      <nav class="service-section-tabs" aria-label="服务类别">
        <button
          v-for="tab in sortedTabs"
          :key="tab.id"
          type="button"
          :class="{ 'is-active': tab.id === activeTabId }"
          @click="handleTabChange(tab.id)"
        >
          {{ tab.name }}
        </button>
      </nav>
      <div class="service-line-connector"></div>
      <article class="service-story" ref="serviceStoryRef">
        <template v-if="paginatedServices.length > 0 && paginatedServices[0].type === 1">
          <div class="service-grid">
            <div
              v-for="(service, index) in paginatedServices"
              :key="service.id"
              class="service-grid-item"
            >
              <span class="grid-icon">
                <img v-if="service.cover" :src="service.cover" :alt="service.title" />
                <span v-else>{{ index + 1 }}</span>
              </span>
              <p class="grid-title">{{ service.title }}</p>
              <p class="grid-subtitle">{{ service.title_en }}</p>
            </div>
          </div>
        </template>
        
        <div
          v-if="!isLoading && (!paginatedServices.length || paginatedServices[0].type !== 1)"
          v-for="(service, index) in paginatedServices"
          :key="service.id"
          class="service-story-row"
        >
          <span>{{ String(((currentPage - 1) * pageSize) + index + 1).padStart(2, '0') }}</span>
          <p>{{ service.title }}</p>
        </div>
        
        <div v-if="!isLoading && totalPages > 1" class="pagination">
            <button type="button" class="pagination-btn" :disabled="currentPage === 1" @click="prevPage">
              上一页
            </button>
            <div class="pagination-numbers">
              <button
                v-for="page in totalPages"
                :key="page"
                type="button"
                :class="{ 'is-active': page === currentPage }"
                @click="goToPage(page)"
              >
                {{ page }}
              </button>
            </div>
            <button type="button" class="pagination-btn" :disabled="currentPage === totalPages" @click="nextPage">
            下一页
            </button>
        </div>
      </article>
    </section>
  </MemberPageShell>
</template>
