<script setup lang="ts">
import { Download } from '@element-plus/icons-vue'
import MemberPageShell from '@shared/components/MemberPageShell.vue'
import '@/styles/pages/records.css'

const rows = [
  [
    'B20260409170002148803',
    '增值',
    '虚拟币',
    'USDT',
    '0',
    '5.9',
    '0',
    '5.9',
    '2026-04-09 17:00:02',
    '完成',
  ],
  [
    'B2026040210060222617',
    '增值',
    '虚拟币',
    'USDT',
    '0',
    '0.910113',
    '0',
    '0.910113',
    '2026-04-02 10:06:02',
    '完成',
  ],
  [
    'B20260331174603164917',
    '增值',
    '虚拟币',
    'USDT',
    '0',
    '5.9925',
    '0',
    '5.9925',
    '2026-03-31 17:46:03',
    '完成',
  ],
  [
    'B20260331170208903915',
    '提取',
    '虚拟币',
    'USDT',
    '0',
    '0.01015',
    '0.00015',
    '0.01',
    '2026-03-31 17:02:08',
    '待处理',
  ],
  [
    'B2026033117011258520',
    '提取',
    '虚拟币',
    'USDT',
    '0',
    '0.01015',
    '0.00015',
    '0.01',
    '2026-03-31 17:01:12',
    '待处理',
  ],
]
const headings = [
  '订单编号',
  '类型',
  '支付方式',
  '货币',
  '汇率',
  '交易金额',
  '手续费',
  '净金额',
  '日期',
  '状态',
  '操作',
]
</script>

<template>
  <MemberPageShell title="交易记录">
    <section class="records-page">
      <div class="records-toolbar">
        <div class="record-filters">
          <select aria-label="选择户口">
            <option>选择户口</option>
          </select>
          <select aria-label="选择年份">
            <option>选择年份</option>
          </select>
          <select aria-label="选择月份">
            <option>选择月份</option>
          </select>
        </div>
        <button class="export-button" type="button">
          <Download />
          导出月度账单
        </button>
      </div>
      <div class="records-table-wrap">
        <table class="records-table">
          <thead>
            <tr>
              <th v-for="heading in headings" :key="heading">{{ heading }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rows" :key="row[0]">
              <td v-for="(value, index) in row" :key="`${row[0]}-${headings[index]}`">
                {{ value }}
              </td>
              <td><button type="button">详情</button></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </MemberPageShell>
</template>
