<template>
  <div class="relative">
    <label v-if="label" :for="id" class="block text-sm font-medium text-text-muted mb-2">
      {{ label }}
      <span v-if="required" class="text-error ml-1">*</span>
    </label>
    <div class="relative">
      <span v-if="prefix" class="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted font-medium">
        {{ prefix }}
      </span>
      <input
        :id="id"
        type="text"
        :value="displayValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        :class="[
          'w-full h-10 px-3 border rounded-lg text-text bg-surface-strong transition-all duration-200 outline-none',
          prefix ? 'pl-8' : '',
          suffix || showCurrency ? 'pr-16' : '',
          error ? 'border-error focus:ring-error/20' : 'border-border hover:border-border-strong focus:border-primary focus:ring-primary/20',
          disabled ? 'bg-surface-muted cursor-not-allowed opacity-60' : '',
        ]"
        @input="handleInput"
        @blur="handleBlur"
        @focus="handleFocus"
      />
      <div v-if="showCurrency" class="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1">
        <button
          v-if="!readonly && !disabled"
          type="button"
          class="text-text-muted hover:text-primary transition-colors"
          @click="decrease"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4" />
          </svg>
        </button>
        <span class="text-sm font-medium text-text-muted min-w-[40px] text-center">
          {{ currencySymbol }}
        </span>
        <button
          v-if="!readonly && !disabled"
          type="button"
          class="text-text-muted hover:text-primary transition-colors"
          @click="increase"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>
      <span v-else-if="suffix" class="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted">
        {{ suffix }}
      </span>
    </div>
    <p v-if="error" class="mt-2 text-sm text-error">{{ error }}</p>
    <p v-if="helpText && !error" class="mt-2 text-sm text-text-muted">{{ helpText }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  modelValue: number | undefined;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  readonly?: boolean;
  required?: boolean;
  error?: string;
  helpText?: string;
  prefix?: string;
  suffix?: string;
  showCurrency?: boolean;
  currencySymbol?: string;
  min?: number;
  max?: number;
  step?: number;
  decimal?: number;
  id?: string;
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: '0.00',
  disabled: false,
  readonly: false,
  required: false,
  showCurrency: false,
  currencySymbol: '¥',
  min: 0,
  step: 1,
  decimal: 2,
});

const emit = defineEmits<{
  'update:modelValue': [value: number | undefined];
  blur: [event: FocusEvent];
  focus: [event: FocusEvent];
  change: [value: number | undefined];
}>();

const displayValue = computed({
  get: () => {
    if (props.modelValue === undefined || props.modelValue === null) return '';
    return formatNumber(props.modelValue);
  },
  set: (val: string) => {
    const cleaned = val.replace(/[^\d.]/g, '');
    const parts = cleaned.split('.');
    let result = parts[0] ? parseInt(parts[0], 10) : undefined;
    if (parts.length > 1 && props.decimal > 0) {
      const decimalPart = parts[1].slice(0, props.decimal);
      result = parseFloat(`${parts[0] || 0}.${decimalPart}`);
    }
    emit('update:modelValue', result);
    emit('change', result);
  },
});

const formatNumber = (value: number): string => {
  return value.toLocaleString('zh-CN', {
    minimumFractionDigits: props.decimal,
    maximumFractionDigits: props.decimal,
  });
};

const handleInput = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const cleaned = target.value.replace(/[^\d.]/g, '');
  const parts = cleaned.split('.');
  let result: number | undefined;
  
  if (parts[0] === '') {
    result = undefined;
  } else if (parts.length > 1) {
    const decimalPart = parts[1].slice(0, props.decimal);
    result = parseFloat(`${parts[0]}.${decimalPart}`);
  } else {
    result = parseInt(parts[0], 10);
  }
  
  emit('update:modelValue', result);
  emit('change', result);
};

const handleBlur = (event: FocusEvent) => {
  emit('blur', event);
};

const handleFocus = (event: FocusEvent) => {
  emit('focus', event);
};

const increase = () => {
  let newValue = (props.modelValue || 0) + props.step;
  if (props.max !== undefined && newValue > props.max) newValue = props.max;
  emit('update:modelValue', newValue);
  emit('change', newValue);
};

const decrease = () => {
  let newValue = (props.modelValue || 0) - props.step;
  if (props.min !== undefined && newValue < props.min) newValue = props.min;
  emit('update:modelValue', newValue);
  emit('change', newValue);
};
</script>
