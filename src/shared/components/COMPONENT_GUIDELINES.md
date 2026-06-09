# 组件设计约束文档

## 1. 什么时候需要新增组件

### 1.1 必须新增组件的场景
- **跨页面复用**：相同的 UI 逻辑在 2 个或以上页面中使用
- **业务逻辑复杂**：某个页面功能过于复杂，需要拆分成独立的可测试单元
- **原子化需求**：需要基础组件库中不存在的基础 UI 元素
- **设计系统要求**：需要统一视觉风格，建立可复用的设计模式

### 1.2 不需要新增组件的场景
- **一次性功能**：只在单个页面使用，且不太可能复用的功能
- **过于简单**：功能只需要几行代码，抽象成组件反而增加复杂度
- **过度工程化**：为了"以后可能用到"而提前抽象

### 1.3 新增组件的决策流程
```
问题识别 → 评估复用性 → 评估复杂度 → 决策
   ↓            ↓            ↓
  是否跨页面   复用频率如何    抽象成本
  使用？       高/低？
```

## 2. 组件放置位置规范

### 2.1 目录结构
```
src/
├── shared/
│   └── components/
│       ├── base/              # 基础组件（Button、Input、Select 等）
│       │   ├── Button.vue
│       │   ├── Input.vue
│       │   └── index.ts
│       ├── business/          # 业务组件（AmountInput、KycStepForm 等）
│       │   ├── AmountInput.vue
│       │   ├── CurrencySelect.vue
│       │   └── index.ts
│       └── index.ts           # 统一导出
└── modules/
    └── [module]/              # 页面特定组件
        └── components/
            └── PageSpecific.vue
```

### 2.2 组件分类规则

| 类型 | 位置 | 说明 |
|-----|------|------|
| 基础组件 | `shared/components/base/` | 无业务逻辑的纯 UI 组件，如 Button、Input |
| 业务组件 | `shared/components/business/` | 包含业务逻辑的组件，如 AmountInput、KycStepForm |
| 页面组件 | `modules/[module]/components/` | 仅在特定模块使用的组件 |

### 2.3 组件文件命名
- 使用 PascalCase 命名法：`UserCard.vue`、`TransactionList.vue`
- 组件名称应该清晰表达用途
- 避免使用缩写（除非是通用术语）

## 3. Props 命名规则

### 3.1 命名规范
```typescript
// ✅ 正确：使用 camelCase
defineProps<{
  userName: string;
  maxAmount: number;
  isLoading: boolean;
  onSubmit: () => void;
}>();

// ❌ 错误：使用 kebab-case 或其他形式
defineProps<{
  'user-name': string;      // kebab-case 不推荐
  UserName: string;         // PascalCase 不推荐
}>();
```

### 3.2 Props 命名前缀规则

| 前缀 | 用法 | 示例 |
|-----|------|------|
| 无前缀 | 普通属性 | `title`, `size`, `type` |
| `is` / `has` | 布尔属性 | `isLoading`, `hasError`, `isVisible` |
| `on` | 事件处理器 | `onClick`, `onChange`, `onSubmit` |
| `should` | 可选行为 | `shouldValidate`, `shouldAutoFocus` |

### 3.3 Props 类型定义
```typescript
// 使用 TypeScript 接口定义 Props
interface Props {
  // 必需属性
  title: string;
  onConfirm: () => void;

  // 可选属性 - 使用 withDefaults 设置默认值
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
}

// 带默认值的 Props
withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'md',
  disabled: false,
});
```

### 3.4 Props 命名示例

| 场景 | 正确命名 | 错误命名 |
|-----|---------|---------|
| 输入框占位符 | `placeholder` | `placeHolder`, `inputPlaceholder` |
| 是否禁用 | `disabled` | `isDisabled`, `disable` |
| 加载状态 | `isLoading` | `loading`, `showSpinner` |
| 点击回调 | `onClick` | `handleClick`, `click` |
| 模型值绑定 | `modelValue` | `value`, `selectedValue` |

## 4. Emits 命名规则

### 4.1 命名规范
```typescript
// ✅ 正确：使用 camelCase，名称表达事件含义
const emit = defineEmits<{
  'update:modelValue': [value: string];
  'change': [value: string];
  'click': [event: MouseEvent];
  'focus': [event: FocusEvent];
}>();

// ❌ 错误：使用不一致的命名
const emit = defineEmits<{
  'UpdateModelValue': [value: string];  // PascalCase
  'valueChange': [value: string];      // 缺少冒号
}>();
```

### 4.2 Emits 命名前缀规则

| 前缀 | 用法 | 示例 |
|-----|------|------|
| `update:` | 双向绑定更新 | `update:modelValue`, `update:visible` |
| `change` | 值变化事件 | `change`, `pageChange`, `filterChange` |
| `click` | 点击事件 | `click`, `submit`, `close` |
| `focus` | 焦点事件 | `focus`, `blur` |

### 4.3 Emits 参数命名
```typescript
// ✅ 正确：参数命名清晰
const emit = defineEmits<{
  'update:modelValue': [value: string];
  'change': [value: string, oldValue: string];
  'error': [error: Error, context: object];
}>();

// ❌ 错误：参数命名模糊
const emit = defineEmits<{
  'update:modelValue': [val: string];      // 缩写不清晰
  'change': [v: string];                    // 缩写不清晰
}>();
```

## 5. 组件编写规范

### 5.1 组件结构模板
```vue
<template>
  <div class="component-wrapper">
    <!-- 内容 -->
  </div>
</template>

<script setup lang="ts">
// 1. 导入
import { ref, computed } from 'vue';

// 2. Props 定义
interface Props {
  title: string;
  type?: 'primary' | 'secondary';
}

const props = withDefaults(defineProps<Props>(), {
  type: 'primary',
});

// 3. Emits 定义
const emit = defineEmits<{
  'update:visible': [visible: boolean];
  'confirm': [];
}>();

// 4. 响应式数据
const isLoading = ref(false);

// 5. 计算属性
const classNames = computed(() => {
  return `size-${props.size}`;
});

// 6. 方法
const handleSubmit = () => {
  emit('confirm');
};

// 7. 生命周期 (如需要)
import { onMounted } from 'vue';
onMounted(() => {
  // 初始化逻辑
});

// 8. 暴露给父组件的方法 (如需要)
defineExpose({
  open: () => { isLoading.value = true; },
  close: () => { isLoading.value = false; },
});
</script>

<style scoped>
/* 使用 design tokens */
.component-wrapper {
  padding: var(--spacing-4);
  background: var(--color-surface);
}
</style>
```

### 5.2 组件设计原则

1. **单一职责**：每个组件只负责一个功能
2. **纯展示组件优先**：优先创建无状态的展示组件
3. **插槽化**：使用插槽提高组件灵活性
4. **配置化**：通过 props 控制行为，而非条件渲染多个组件
5. **事件驱动**：父子组件通信使用 emits，而非直接修改 props

### 5.3 样式规范
```vue
<style scoped>
/* ✅ 正确：使用 design tokens */
.button {
  padding: var(--spacing-3) var(--spacing-6);
  background: var(--color-primary);
  border-radius: var(--radius-md);
  color: var(--color-text);
}

/* ❌ 错误：使用硬编码值 */
.button {
  padding: 12px 24px;
  background: #991e23;
  border-radius: 6px;
  color: #17212b;
}
</style>
```

## 6. 组件文档要求

每个组件文件头部应包含注释说明：
```typescript
/**
 * Button 组件
 *
 * @description 基础按钮组件，支持多种变体和尺寸
 * @example
 * <Button variant="primary" size="md" @click="handleClick">
 *   提交
 * </Button>
 *
 * @props variant - 按钮样式变体
 * @props size - 按钮尺寸
 * @emits click - 点击事件
 */
```

## 7. 组件审核清单

新增组件时，确保满足以下条件：

- [ ] 是否在正确的目录位置？
- [ ] Props 是否使用了正确的命名规范？
- [ ] Emits 是否使用了正确的命名规范？
- [ ] 是否使用了 design tokens？
- [ ] 是否有完整的类型定义？
- [ ] 是否有适当的注释和文档？
- [ ] 是否在 `index.ts` 中导出？
- [ ] 样式是否使用了 scoped？
- [ ] 组件是否可以访问？
