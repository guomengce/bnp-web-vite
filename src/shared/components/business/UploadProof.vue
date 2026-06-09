<template>
  <div class="upload-proof">
    <!-- Upload Types -->
    <div class="flex items-center gap-2 mb-4">
      <button
        v-for="type in uploadTypes"
        :key="type.value"
        type="button"
        :class="[
          'px-4 py-2 text-sm font-medium rounded-lg transition-colors',
          selectedType === type.value
            ? 'bg-primary text-white'
            : 'bg-surface-muted text-text hover:bg-surface',
        ]"
        @click="selectedType = type.value"
      >
        {{ type.label }}
      </button>
    </div>
    
    <!-- Upload Area -->
    <div
      :class="[
        'relative border-2 border-dashed rounded-xl p-8 text-center transition-all',
        isDragging
          ? 'border-primary bg-primary/5'
          : 'border-border hover:border-border-strong',
        isUploading ? 'opacity-50 pointer-events-none' : '',
      ]"
      @dragover.prevent="isDragging = true"
      @dragleave="isDragging = false"
      @drop.prevent="handleDrop"
      @click="openFileDialog"
    >
      <input
        ref="fileInputRef"
        type="file"
        :accept="acceptTypes"
        class="hidden"
        @change="handleFileSelect"
      />
      
      <!-- Uploading State -->
      <div v-if="isUploading" class="flex flex-col items-center">
        <svg class="w-12 h-12 text-primary animate-spin mb-4" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
        <p class="text-sm text-text-muted">上传中...</p>
        <div class="w-full bg-surface-muted rounded-full h-2 mt-3">
          <div
            class="bg-primary h-2 rounded-full transition-all duration-300"
            :style="{ width: `${uploadProgress}%` }"
          />
        </div>
      </div>
      
      <!-- Empty State -->
      <div v-else-if="!uploadedFile" class="flex flex-col items-center">
        <svg class="w-12 h-12 text-text-muted mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
        <p class="text-sm font-medium text-text mb-1">
          {{ isDragging ? '释放文件以上传' : '点击或拖拽文件到此处' }}
        </p>
        <p class="text-xs text-text-muted">
          支持 {{ acceptTypes }} 格式，最大 {{ formatFileSize(maxSize) }}
        </p>
      </div>
      
      <!-- Uploaded State -->
      <div v-else class="flex items-center gap-4">
        <div class="w-16 h-16 rounded-lg bg-surface-muted flex items-center justify-center overflow-hidden">
          <img
            v-if="isImage"
            :src="previewUrl ?? undefined"
            :alt="uploadedFile.name"
            class="w-full h-full object-cover"
          />
          <svg v-else class="w-8 h-8 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <div class="flex-1 text-left">
          <p class="text-sm font-medium text-text truncate">{{ uploadedFile.name }}</p>
          <p class="text-xs text-text-muted">{{ formatFileSize(uploadedFile.size) }}</p>
        </div>
        <button
          type="button"
          class="p-2 text-text-muted hover:text-error hover:bg-error/10 rounded-lg transition-colors"
          @click.stop="removeFile"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
    
    <!-- Requirements -->
    <div v-if="requirements" class="mt-4 p-3 bg-surface-muted rounded-lg">
      <p class="text-xs font-medium text-text-muted mb-2">上传要求：</p>
      <ul class="space-y-1">
        <li
          v-for="(req, index) in requirements"
          :key="index"
          class="flex items-start gap-2 text-xs text-text-muted"
        >
          <svg class="w-3 h-3 mt-0.5 text-primary flex-shrink-0" fill="currentColor" viewBox="0 0 8 8">
            <circle cx="4" cy="4" r="3" />
          </svg>
          {{ req }}
        </li>
      </ul>
    </div>
    
    <!-- Error Message -->
    <p v-if="error" class="mt-2 text-sm text-error">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

interface Props {
  accept?: string;
  maxSize?: number;
  requirements?: string[];
}

const props = withDefaults(defineProps<Props>(), {
  accept: '.jpg,.jpeg,.png,.pdf',
  maxSize: 5 * 1024 * 1024, // 5MB
});

const emit = defineEmits<{
  'update:file': [file: File | null];
  change: [file: File | null];
  error: [message: string];
}>();

const uploadTypes = [
  { label: '身份证', value: 'id_card' },
  { label: '护照', value: 'passport' },
  { label: '驾驶证', value: 'driver_license' },
  { label: '其他', value: 'other' },
];

const selectedType = ref('id_card');
const fileInputRef = ref<HTMLInputElement | null>(null);
const isDragging = ref(false);
const isUploading = ref(false);
const uploadProgress = ref(0);
const uploadedFile = ref<File | null>(null);
const previewUrl = ref<string | null>(null);
const error = ref<string | null>(null);

const acceptTypes = computed(() => props.accept);

const isImage = computed(() => {
  return uploadedFile.value?.type.startsWith('image/');
});

const openFileDialog = () => {
  if (!isUploading.value) {
    fileInputRef.value?.click();
  }
};

const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const files = Array.from(target.files || []);
  if (files.length > 0) {
    processFile(files[0]);
  }
  target.value = '';
};

const handleDrop = (event: DragEvent) => {
  isDragging.value = false;
  const files = Array.from(event.dataTransfer?.files || []);
  if (files.length > 0) {
    processFile(files[0]);
  }
};

const processFile = (file: File) => {
  error.value = null;
  
  if (file.size > props.maxSize) {
    error.value = `文件大小超过限制 (最大 ${formatFileSize(props.maxSize)})`;
    emit('error', error.value);
    return;
  }
  
  const allowedTypes = props.accept.split(',').map((t) => t.trim().toLowerCase());
  if (!allowedTypes.some((type) => file.name.toLowerCase().endsWith(type))) {
    error.value = '不支持的文件格式';
    emit('error', error.value);
    return;
  }
  
  simulateUpload(file);
};

const simulateUpload = (file: File) => {
  isUploading.value = true;
  uploadProgress.value = 0;
  
  const interval = setInterval(() => {
    uploadProgress.value += Math.random() * 30;
    if (uploadProgress.value >= 100) {
      uploadProgress.value = 100;
      clearInterval(interval);
      
      setTimeout(() => {
        uploadedFile.value = file;
        if (file.type.startsWith('image/')) {
          previewUrl.value = URL.createObjectURL(file);
        }
        isUploading.value = false;
        emit('update:file', file);
        emit('change', file);
      }, 300);
    }
  }, 200);
};

const removeFile = () => {
  if (previewUrl.value) {
    URL.revokeObjectURL(previewUrl.value);
  }
  uploadedFile.value = null;
  previewUrl.value = null;
  error.value = null;
  emit('update:file', null);
  emit('change', null);
};

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
};
</script>
