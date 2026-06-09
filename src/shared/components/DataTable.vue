<template>
  <div class="datatable-container">
    <!-- Table Container -->
    <div class="table-wrapper">
      <table class="data-table">
        <thead>
          <tr>
            <th
              v-for="column in columns"
              :key="column.key"
              :style="column.width ? { width: column.width } : {}"
              :class="[
                'table-header-cell',
                column.align === 'right' ? 'text-right' : '',
                column.align === 'center' ? 'text-center' : '',
              ]"
            >
              {{ column.label }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(row, rowIndex) in processedData"
            :key="row.id !== undefined ? String(row.id) : rowIndex"
            class="table-row"
          >
            <td
              v-for="column in columns"
              :key="column.key"
              :class="[
                'table-cell',
                column.align === 'right' ? 'text-right' : '',
                column.align === 'center' ? 'text-center' : '',
              ]"
            >
              <slot
                :name="`cell-${column.key}`"
                :row="row"
                :value="row[column.key]"
              >
                {{ row[column.key] }}
              </slot>
            </td>
          </tr>
          <tr v-if="data.length === 0">
            <td :colspan="columns.length" class="empty-cell">
              <EmptyState
                v-if="emptyState"
                :icon="emptyState.icon"
                :title="emptyState.title"
                :description="emptyState.description"
              />
              <span v-else class="empty-text">{{ emptyText || '暂无数据' }}</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    
    <!-- Pagination -->
    <div v-if="pagination" class="pagination-container">
      <span class="pagination-info">
        显示 {{ (pagination.currentPage - 1) * pagination.pageSize + 1 }} - 
        {{ Math.min(pagination.currentPage * pagination.pageSize, pagination.total) }} 
        条，共 {{ pagination.total }} 条
      </span>
      <div class="pagination-controls">
        <button
          type="button"
          :disabled="pagination.currentPage === 1"
          class="pagination-btn pagination-btn-prev"
          @click="$emit('pageChange', pagination.currentPage - 1)"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <span class="pagination-current">{{ pagination.currentPage }}</span>
        <button
          type="button"
          :disabled="pagination.currentPage >= Math.ceil(pagination.total / pagination.pageSize)"
          class="pagination-btn pagination-btn-next"
          @click="$emit('pageChange', pagination.currentPage + 1)"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import EmptyState from './EmptyState.vue';

export interface TableColumn {
  key: string;
  label: string;
  align?: 'left' | 'right' | 'center';
  width?: string;
}

export interface PaginationInfo {
  currentPage: number;
  pageSize: number;
  total: number;
}

export interface EmptyStateConfig {
  icon?: string;
  title?: string;
  description?: string;
}

interface Props {
  columns: TableColumn[];
  data: Record<string, unknown>[];
  renderRow?: (row: Record<string, unknown>) => Record<string, unknown>;
  pagination?: PaginationInfo;
  emptyState?: EmptyStateConfig;
  emptyText?: string;
}

const props = defineProps<Props>();

defineEmits<{
  pageChange: [page: number];
}>();

const processedData = computed(() => {
  if (!props.renderRow) return props.data;
  return props.data.map(props.renderRow!);
});
</script>

<style scoped>
.datatable-container {
  width: 100%;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

.table-wrapper {
  background: #ffffff;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05), 0 1px 2px rgba(0, 0, 0, 0.03);
  overflow: hidden;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.table-header-cell {
  padding: 14px 16px;
  text-align: left;
  font-size: 14px;
  font-weight: 600;
  color: #4b5563;
  background: linear-gradient(180deg, #f9fafb 0%, #f3f4f6 100%);
  border-bottom: 2px solid #e5e7eb;
  white-space: nowrap;
}

.table-header-cell:first-child {
  border-top-left-radius: 12px;
}

.table-header-cell:last-child {
  border-top-right-radius: 12px;
}

.table-row {
  border-bottom: 1px solid #f3f4f6;
  transition: all 0.15s ease;
}

.table-row:hover {
  background-color: #f9fafb;
}

.table-row:last-child .table-cell:first-child {
  border-bottom-left-radius: 12px;
}

.table-row:last-child .table-cell:last-child {
  border-bottom-right-radius: 12px;
}

.table-cell {
  padding: 14px 16px;
  font-size: 14px;
  color: #374151;
  vertical-align: middle;
}

.empty-cell {
  padding: 48px 24px;
  text-align: center;
}

.empty-text {
  color: #9ca3af;
  font-size: 14px;
}

.pagination-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  margin-top: 8px;
}

.pagination-info {
  font-size: 13px;
  color: #6b7280;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pagination-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #ffffff;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.15s ease;
}

.pagination-btn:hover:not(:disabled) {
  background: #f9fafb;
  border-color: #d1d5db;
  color: #374151;
}

.pagination-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.pagination-current {
  min-width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 500;
  color: #374151;
}

@media (max-width: 640px) {
  .table-header-cell,
  .table-cell {
    padding: 12px 12px;
    font-size: 13px;
  }
  
  .pagination-container {
    flex-direction: column;
    gap: 12px;
    text-align: center;
  }
}
</style>
