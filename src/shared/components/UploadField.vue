<template>
  <div>
    <label v-if="label" class="block text-sm font-medium text-text-muted mb-2">
      {{ label }}
      <span v-if="required" class="text-error ml-1">*</span>
    </label>
    
    <!-- Upload Area -->
    <div
      :class="[
        'relative border-2 border-dashed rounded-lg p-8 text-center transition-all cursor-pointer',
        isDragging
          ? 'border-primary bg-primary/5'
          : 'border-border hover:border-border-strong',
        disabled ? 'opacity-50 cursor-not-allowed' : '',
      ]"
      @click="handleClick"
      @dragover.prevent="handleDragOver"
      @dragleave="handleDragLeave"
      @drop.prevent="handleDrop"
    >
      <input
        ref="fileInputRef"
        type="file"
        :accept="accept"
        :multiple="multiple"
        :disabled="disabled"
        class="hidden"
        @change="handleFileChange"
      />
      
      <svg class="w-12 h-12 mx-auto text-text-muted mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
      </svg>
      
      <p class="text-sm font-medium text-text mb-1">
        {{ isDragging ? '释放文件以上传' : '点击或拖拽文件到此处上传' }}
      </p>
      <p class="text-xs text-text-muted">
        {{ accept || '支持所有格式' }}
        <span v-if="maxSize" class="ml-1">· 最大 {{ formatFileSize(maxSize) }}</span>
      </p>
    </div>
    
    <!-- Uploaded Files -->
    <div v-if="files.length > 0" class="mt-4 space-y-2">
      <div
        v-for="(file, index) in files"
        :key="index"
        class="flex items-center justify-between p-3 bg-surface-muted rounded-lg"
      >
        <div class="flex items-center gap-3">
          <svg class="w-5 h-5 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <div>
            <p class="text-sm text-text truncate max-w-xs">{{ file.name }}</p>
            <p class="text-xs text-text-muted">{{ formatFileSize(file.size) }}</p>
          </div>
        </div>
        <button
          type="button"
          class="text-text-muted hover:text-error transition-colors"
          @click="removeFile(index)"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
    
    <p v-if="error" class="mt-2 text-sm text-error">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

interface Props {
  label?: string;
  accept?: string;
  multiple?: boolean;
  maxSize?: number;
  disabled?: boolean;
  required?: boolean;
  error?: string;
}

const props = withDefaults(defineProps<Props>(), {
  multiple: false,
  disabled: false,
  required: false,
});

const emit = defineEmits<{
  'update:files': [files: File[]];
  change: [files: File[]];
  error: [message: string];
}>();

const fileInputRef = ref<HTMLInputElement | null>(null);
const isDragging = ref(false);
const files = ref<File[]>([]);

const handleClick = () => {
  if (!props.disabled && fileInputRef.value) {
    fileInputRef.value.click();
  }
};

const handleDragOver = () => {
  if (!props.disabled) {
    isDragging.value = true;
  }
};

const handleDragLeave = () => {
  isDragging.value = false;
};

const handleDrop = (event: DragEvent) => {
  isDragging.value = false;
  if (props.disabled) return;
  
  const droppedFiles = Array.from(event.dataTransfer?.files || []);
  processFiles(droppedFiles);
};

const handleFileChange = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const selectedFiles = Array.from(target.files || []);
  processFiles(selectedFiles);
  target.value = '';
};

const processFiles = (newFiles: File[]) => {
  const validFiles: File[] = [];
  
  for (const file of newFiles) {
    if (props.maxSize && file.size > props.maxSize) {
      emit('error', `${file.name} 超过大小限制`);
      continue;
    }
    validFiles.push(file);
  }
  
  if (props.multiple) {
    files.value = [...files.value, ...validFiles];
  } else {
    files.value = validFiles.slice(0, 1);
  }
  
  emit('update:files', files.value);
  emit('change', files.value);
};

const removeFile = (index: number) => {
  files.value.splice(index, 1);
  emit('update:files', files.value);
  emit('change', files.value);
};

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
};
</script>