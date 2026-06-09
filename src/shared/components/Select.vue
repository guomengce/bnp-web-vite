<template>
  <div class="relative">
    <label v-if="label" :for="id" class="block text-sm font-medium text-text-muted mb-2">
      {{ label }}
      <span v-if="required" class="text-error ml-1">*</span>
    </label>
    <div class="relative" ref="selectRef">
      <button
        type="button"
        :id="id"
        :class="selectClasses"
        :disabled="disabled"
        @click="toggleDropdown"
      >
        <span class="flex-1 text-left truncate">
          {{ selectedOption ? selectedOption.label : placeholder }}
        </span>
        <svg
          :class="['w-4 h-4 ml-2 transition-transform duration-200', { 'rotate-180': isOpen }]"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      
      <Transition name="dropdown">
        <div
          v-if="isOpen"
          class="absolute z-50 w-full mt-1 bg-surface-strong border border-border rounded-lg shadow-lg max-h-60 overflow-y-auto"
        >
          <button
            v-if="allowClear && selectedOption"
            class="w-full px-3 py-2 text-sm text-text-muted hover:bg-surface-muted text-left"
            @click="clearSelection"
          >
            清除选择
          </button>
          <button
            v-for="option in options"
            :key="option.value"
            :class="[
              'w-full px-3 py-2 text-sm text-left transition-colors',
              selectedValue === option.value
                ? 'bg-primary/10 text-primary font-medium'
                : 'text-text hover:bg-surface-muted',
            ]"
            @click="selectOption(option)"
          >
            {{ option.label }}
          </button>
          <div
            v-if="options.length === 0"
            class="px-3 py-4 text-sm text-text-muted text-center"
          >
            暂无选项
          </div>
        </div>
      </Transition>
    </div>
    <p v-if="error" class="mt-2 text-sm text-error">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';

export interface SelectOption {
  value: string | number;
  label: string;
}

interface Props {
  modelValue: string | number | undefined;
  label?: string;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  allowClear?: boolean;
  id?: string;
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: '请选择',
  disabled: false,
  required: false,
  allowClear: false,
});

const emit = defineEmits<{
  'update:modelValue': [value: string | number | undefined];
  change: [option: SelectOption | undefined];
}>();

const selectRef = ref<HTMLElement | null>(null);
const isOpen = ref(false);

const selectedValue = computed({
  get: () => props.modelValue,
  set: (value) => {
    emit('update:modelValue', value);
    const option = props.options.find((o) => o.value === value);
    emit('change', option);
  },
});

const selectedOption = computed(() => {
  return props.options.find((o) => o.value === props.modelValue);
});

const selectClasses = computed(() => {
  const baseClasses = 'w-full h-10 px-3 py-2 border rounded-lg text-text bg-surface-strong transition-all duration-200 outline-none flex items-center justify-between';
  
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

const toggleDropdown = () => {
  if (!props.disabled) {
    isOpen.value = !isOpen.value;
  }
};

const selectOption = (option: SelectOption) => {
  selectedValue.value = option.value;
  isOpen.value = false;
};

const clearSelection = () => {
  selectedValue.value = undefined;
  isOpen.value = false;
};

const handleClickOutside = (event: MouseEvent) => {
  if (selectRef.value && !selectRef.value.contains(event.target as Node)) {
    isOpen.value = false;
  }
};

onMounted(() => {
  document.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
});
</script>

<style scoped>
.dropdown-enter-active,
.dropdown-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
