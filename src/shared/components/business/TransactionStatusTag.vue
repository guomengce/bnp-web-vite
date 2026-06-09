<template>
  <span :class="tagClasses">
    <span v-if="showDot" :class="dotClasses" />
    {{ label }}
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  status: TransactionStatus;
  size?: 'sm' | 'md';
  showDot?: boolean;
}

export type TransactionStatus =
  | 'pending'
  | 'processing'
  | 'success'
  | 'failed'
  | 'cancelled'
  | 'refunded'
  | 'expired';

const props = withDefaults(defineProps<Props>(), {
  size: 'md',
  showDot: true,
});

const statusConfig: Record<TransactionStatus, { label: string; class: string; dotClass: string }> = {
  pending: {
    label: '待处理',
    class: 'bg-warning/10 text-warning border-warning/20',
    dotClass: 'bg-warning',
  },
  processing: {
    label: '处理中',
    class: 'bg-info/10 text-info border-info/20',
    dotClass: 'bg-info',
  },
  success: {
    label: '成功',
    class: 'bg-success/10 text-success border-success/20',
    dotClass: 'bg-success',
  },
  failed: {
    label: '失败',
    class: 'bg-error/10 text-error border-error/20',
    dotClass: 'bg-error',
  },
  cancelled: {
    label: '已取消',
    class: 'bg-text-muted/10 text-text-muted border-text-muted/20',
    dotClass: 'bg-text-muted',
  },
  refunded: {
    label: '已退款',
    class: 'bg-purple-500/10 text-purple-600 border-purple-500/20',
    dotClass: 'bg-purple-500',
  },
  expired: {
    label: '已过期',
    class: 'bg-neutral-500/10 text-neutral-600 border-neutral-500/20',
    dotClass: 'bg-neutral-500',
  },
};

const config = computed(() => statusConfig[props.status] || statusConfig.pending);

const label = computed(() => config.value.label);

const tagClasses = computed(() => {
  const baseClasses = 'inline-flex items-center gap-1.5 font-medium border rounded-full';
  
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
  };
  
  return `${baseClasses} ${sizeClasses[props.size]} ${config.value.class}`;
});

const dotClasses = computed(() => {
  const sizeClasses = {
    sm: 'w-1.5 h-1.5',
    md: 'w-2 h-2',
  };
  
  return `${sizeClasses[props.size]} rounded-full ${config.value.dotClass}`;
});
</script>
