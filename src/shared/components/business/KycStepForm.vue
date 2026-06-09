<template>
  <div class="kyc-step-form">
    <!-- Steps Progress -->
    <div class="mb-8">
      <div class="flex items-center justify-between">
        <div
          v-for="(step, index) in steps"
          :key="index"
          class="flex items-center"
          :class="{ 'flex-1': index < steps.length - 1 }"
        >
          <!-- Step Circle -->
          <div class="flex flex-col items-center">
            <div
              :class="[
                'w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm transition-all duration-300',
                currentStep > index
                  ? 'bg-primary text-white'
                  : currentStep === index
                    ? 'bg-primary text-white ring-4 ring-primary/20'
                    : 'bg-surface-muted text-text-muted',
              ]"
            >
              <svg v-if="currentStep > index" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
              <span v-else>{{ index + 1 }}</span>
            </div>
            <span
              :class="[
                'mt-2 text-xs font-medium',
                currentStep >= index ? 'text-text' : 'text-text-muted',
              ]"
            >
              {{ step.title }}
            </span>
          </div>
          
          <!-- Connector Line -->
          <div
            v-if="index < steps.length - 1"
            class="flex-1 h-0.5 mx-4 transition-all duration-300"
            :class="currentStep > index ? 'bg-primary' : 'bg-border'"
          />
        </div>
      </div>
    </div>
    
    <!-- Step Content -->
    <div class="bg-surface border border-border rounded-xl p-6">
      <div class="mb-6">
        <h3 class="text-lg font-semibold text-text">{{ currentStepData.title }}</h3>
        <p class="text-sm text-text-muted mt-1">{{ currentStepData.description }}</p>
      </div>
      
      <slot :name="`step-${currentStep}`" />
    </div>
    
    <!-- Navigation -->
    <div class="flex items-center justify-between mt-6">
      <button
        v-if="currentStep > 0"
        type="button"
        class="px-4 py-2 text-sm font-medium text-text-muted hover:text-text hover:bg-surface-muted rounded-lg transition-colors"
        @click="previousStep"
      >
        <svg class="w-4 h-4 mr-1 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
        </svg>
        上一步
      </button>
      <div v-else />
      
      <div class="flex items-center gap-3">
        <button
          v-if="currentStep < steps.length - 1"
          type="button"
          class="px-6 py-2 bg-primary text-white font-semibold rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          :disabled="!canProceed"
          @click="nextStep"
        >
          下一步
          <svg class="w-4 h-4 ml-1 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
          </svg>
        </button>
        <button
          v-else
          type="button"
          class="px-6 py-2 bg-primary text-white font-semibold rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          :disabled="!canProceed"
          @click="handleSubmit"
        >
          提交审核
        </button>
      </div>
    </div>
    
    <!-- Step Status Indicator -->
    <div class="flex items-center justify-center gap-2 mt-4 text-xs text-text-muted">
      <span
        v-for="(step, index) in steps"
        :key="index"
        :class="[
          'px-2 py-1 rounded',
          index === currentStep ? 'bg-primary/10 text-primary font-medium' : '',
        ]"
      >
        {{ step.title }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

export interface KycStep {
  title: string;
  description: string;
}

interface Props {
  steps: KycStep[];
  initialStep?: number;
}

const props = withDefaults(defineProps<Props>(), {
  initialStep: 0,
});

const emit = defineEmits<{
  stepChange: [step: number];
  submit: [];
}>();

const currentStep = ref(props.initialStep);

const currentStepData = computed(() => {
  return props.steps[currentStep.value] || props.steps[0];
});

const canProceed = ref(true);

const setCanProceed = (value: boolean) => {
  canProceed.value = value;
};

defineExpose({ setCanProceed });

const nextStep = () => {
  if (currentStep.value < props.steps.length - 1) {
    currentStep.value++;
    emit('stepChange', currentStep.value);
  }
};

const previousStep = () => {
  if (currentStep.value > 0) {
    currentStep.value--;
    emit('stepChange', currentStep.value);
  }
};

const handleSubmit = () => {
  emit('submit');
};
</script>