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
        :class="[
          'w-full h-10 px-3 border rounded-lg bg-surface-strong transition-all duration-200 outline-none flex items-center justify-between',
          error ? 'border-error focus:ring-error/20' : 'border-border hover:border-border-strong focus:border-primary focus:ring-primary/20',
          disabled ? 'bg-surface-muted cursor-not-allowed opacity-60' : '',
        ]"
        :disabled="disabled"
        @click="toggleDropdown"
      >
        <span class="flex items-center gap-2 flex-1 text-left truncate">
          <span v-if="selectedCurrency" class="text-lg">{{ selectedCurrency.flag }}</span>
          <span class="truncate">
            {{ selectedCurrency ? `${selectedCurrency.code} - ${selectedCurrency.name}` : placeholder }}
          </span>
        </span>
        <svg
          :class="['w-4 h-4 text-text-muted transition-transform duration-200', { 'rotate-180': isOpen }]"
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
          class="absolute z-50 w-full mt-1 bg-surface-strong border border-border rounded-lg shadow-lg max-h-64 overflow-y-auto"
        >
          <div class="p-2">
            <input
              v-model="searchQuery"
              type="text"
              placeholder="搜索货币..."
              class="w-full h-8 px-3 text-sm border border-border rounded-md outline-none focus:border-primary"
            />
          </div>
          <div class="border-t border-border">
            <button
              v-for="currency in filteredCurrencies"
              :key="currency.code"
              :class="[
                'w-full px-3 py-2 flex items-center gap-3 text-left transition-colors',
                modelValue === currency.code
                  ? 'bg-primary/10 text-primary'
                  : 'hover:bg-surface-muted',
              ]"
              @click="selectCurrency(currency)"
            >
              <span class="text-lg">{{ currency.flag }}</span>
              <div class="flex-1 min-w-0">
                <div class="font-medium text-sm truncate">{{ currency.code }}</div>
                <div class="text-xs text-text-muted truncate">{{ currency.name }}</div>
              </div>
              <span v-if="currency.symbol" class="text-sm text-text-muted">{{ currency.symbol }}</span>
            </button>
            <div
              v-if="filteredCurrencies.length === 0"
              class="px-3 py-4 text-sm text-text-muted text-center"
            >
              未找到匹配的货币
            </div>
          </div>
        </div>
      </Transition>
    </div>
    <p v-if="error" class="mt-2 text-sm text-error">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';

export interface Currency {
  code: string;
  name: string;
  symbol?: string;
  flag: string;
}

interface Props {
  modelValue: string | undefined;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  error?: string;
  id?: string;
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: '请选择货币',
  disabled: false,
  required: false,
});

const emit = defineEmits<{
  'update:modelValue': [value: string];
  change: [currency: Currency | undefined];
}>();

const currencies: Currency[] = [
  { code: 'CNY', name: '人民币', symbol: '¥', flag: '🇨🇳' },
  { code: 'USD', name: '美元', symbol: '$', flag: '🇺🇸' },
  { code: 'EUR', name: '欧元', symbol: '€', flag: '🇪🇺' },
  { code: 'GBP', name: '英镑', symbol: '£', flag: '🇬🇧' },
  { code: 'JPY', name: '日元', symbol: '¥', flag: '🇯🇵' },
  { code: 'KRW', name: '韩元', symbol: '₩', flag: '🇰🇷' },
  { code: 'HKD', name: '港币', symbol: 'HK$', flag: '🇭🇰' },
  { code: 'SGD', name: '新加坡元', symbol: 'S$', flag: '🇸🇬' },
  { code: 'AUD', name: '澳大利亚元', symbol: 'A$', flag: '🇦🇺' },
  { code: 'CAD', name: '加拿大元', symbol: 'C$', flag: '🇨🇦' },
  { code: 'CHF', name: '瑞士法郎', symbol: 'Fr', flag: '🇨🇭' },
  { code: 'THB', name: '泰铢', symbol: '฿', flag: '🇹🇭' },
  { code: 'MYR', name: '马来西亚林吉特', symbol: 'RM', flag: '🇲🇾' },
  { code: 'PHP', name: '菲律宾比索', symbol: '₱', flag: '🇵🇭' },
  { code: 'VND', name: '越南盾', symbol: '₫', flag: '🇻🇳' },
  { code: 'IDR', name: '印尼盾', symbol: 'Rp', flag: '🇮🇩' },
  { code: 'INR', name: '印度卢比', symbol: '₹', flag: '🇮🇳' },
  { code: 'AED', name: '阿联酋迪拉姆', symbol: 'د.إ', flag: '🇦🇪' },
  { code: 'SAR', name: '沙特里亚尔', symbol: '﷼', flag: '🇸🇦' },
  { code: 'TWD', name: '新台币', symbol: 'NT$', flag: '🇹🇼' },
];

const selectRef = ref<HTMLElement | null>(null);
const isOpen = ref(false);
const searchQuery = ref('');

const selectedCurrency = computed(() => {
  return currencies.find((c) => c.code === props.modelValue);
});

const filteredCurrencies = computed(() => {
  if (!searchQuery.value) return currencies;
  const query = searchQuery.value.toLowerCase();
  return currencies.filter(
    (c) =>
      c.code.toLowerCase().includes(query) ||
      c.name.toLowerCase().includes(query) ||
      (c.symbol && c.symbol.toLowerCase().includes(query))
  );
});

const toggleDropdown = () => {
  if (!props.disabled) {
    isOpen.value = !isOpen.value;
    if (isOpen.value) {
      searchQuery.value = '';
    }
  }
};

const selectCurrency = (currency: Currency) => {
  emit('update:modelValue', currency.code);
  emit('change', currency);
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