<template>
  <div class="relative">
    <label v-if="label" :for="id" class="block text-sm font-medium text-text-muted mb-2">
      {{ label }}
      <span v-if="required" class="text-error ml-1">*</span>
    </label>
    <div class="relative">
      <span v-if="prefix" class="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">
        {{ prefix }}
      </span>
      <input
        :id="id"
        :type="type"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :readonly="readonly"
        :required="required"
        :class="inputClasses"
        @input="handleInput"
        @focus="handleFocus"
        @blur="handleBlur"
      />
      <span v-if="suffix" class="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted">
        {{ suffix }}
      </span>
      <button
        v-if="clearable && modelValue"
        type="button"
        class="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text"
        @click="clearValue"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
    <p v-if="error" class="mt-2 text-sm text-error">{{ error }}</p>
    <p v-if="helpText && !error" class="mt-2 text-sm text-text-muted">{{ helpText }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  modelValue: string | number | undefined;
  label?: string;
  type?: 'text' | 'password' | 'email' | 'number' | 'tel' | 'url';
  placeholder?: string;
  disabled?: boolean;
  readonly?: boolean;
  required?: boolean;
  error?: string;
  helpText?: string;
  prefix?: string;
  suffix?: string;
  clearable?: boolean;
  id?: string;
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  disabled: false,
  readonly: false,
  required: false,
  clearable: false,
});

const emit = defineEmits<{
  'update:modelValue': [value: string];
  focus: [event: FocusEvent];
  blur: [event: FocusEvent];
}>();

const inputClasses = computed(() => {
  const baseClasses = 'w-full h-10 px-3 pr-10 border rounded-lg text-text bg-surface-strong transition-all duration-200 outline-none';
  
  const stateClasses = {
    default: 'border-border hover:border-border-strong focus:border-primary focus:ring-2 focus:ring-primary/20',
    error: 'border-error focus:border-error focus:ring-error/20',
    disabled: 'bg-surface-muted cursor-not-allowed opacity-60',
  };
  
  let state: keyof typeof stateClasses = 'default';
  if (props.error) state = 'error';
  if (props.disabled) state = 'disabled';
  
  return `${baseClasses} ${stateClasses[state]}`;
});

const handleInput = (event: Event) => {
  const target = event.target as HTMLInputElement;
  emit('update:modelValue', target.value);
};

const handleFocus = (event: FocusEvent) => {
  emit('focus', event);
};

const handleBlur = (event: FocusEvent) => {
  emit('blur', event);
};

const clearValue = () => {
  emit('update:modelValue', '');
};
</script>
