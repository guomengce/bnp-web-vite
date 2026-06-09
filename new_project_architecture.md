# BNP Admin Next 新项目架构方案

## 1. 文档定位

这份文档用于约束新项目 `bnp-web-next` 的工程架构、代码组织、UI 重做方式和迁移规则。

重要原则：
- `migration_inventory.md` 是旧项目功能清单和验收基准。
- 本文档是新项目实现规范。
- 旧项目代码不能照搬，只能参考功能、接口字段、业务状态和用户流程。
- **只实现旧项目中已有的功能，不新增任何客户未要求的功能。**

## 2. 新项目目标

新项目要做到：
- 功能与旧项目保持一致，不新增功能。
- UI 全量重做，形成统一设计系统。
- 组件拆到足够小，页面只做组合和编排。
- API、类型、状态、业务规则集中管理。
- 每个模块边界清晰，便于后续多人协作。
- 工程质量接近中大型公司前端项目：可维护、可测试、可演进。

## 3. 推荐技术栈

### 核心
- Vue 3
- Vite
- TypeScript
- Vue Router
- Pinia
- Element Plus，短期可继续使用，但必须二次封装

### 样式
- UnoCSS 或 Tailwind 风格原子类
- CSS variables 作为 design tokens
- SCSS 只用于复杂组件或全局主题，不在页面里堆大段样式

### 质量工具
- ESLint
- Prettier
- Stylelint，可选
- lint-staged
- commitlint，可选
- vue-tsc
- Vitest
- Playwright，后期接入

## 4. 旧项目禁止照搬清单

以下内容不能从旧项目复制到新项目：

- 大型单文件页面。
- 页面内直接写复杂业务逻辑。
- 页面内散落 API 调用。
- 多套请求层并存。
- `any` 作为默认类型方案。
- `console.log` 作为调试残留。
- localStorage、sessionStorage、封装 storage 混用。
- store 里混合 UI 状态、表单状态、接口请求、上传逻辑。
- 同一业务两套组件并存，例如 `views/trust/modules` 和 `components/trust`。
- 静态资源全量复制。
- 富文本直接 `v-html` 且无安全处理。
- 旧项目的 UI 布局、配色、样式结构。

允许保留：
- 接口路径和字段。
- 路由入口。
- 状态枚举。
- 用户流程。
- 业务校验规则。
- 必要静态资源，但需要重新筛选和命名。

## 5. 推荐目录结构

```text
bnp-web-next/
  src/
    app/
      main.ts
      router/
      store/
      providers/
      layouts/

    shared/
      api/
        http-client.ts
        http-error.ts
        auth-token.ts
        upload-client.ts
      config/
        env.ts
        routes.ts
      constants/
        enums.ts
        storage-keys.ts
      hooks/
        use-breakpoint.ts
        use-countdown.ts
        use-disclosure.ts
      lib/
        date.ts
        money.ts
        object.ts
        validators.ts
      styles/
        tokens.css
        reset.css
        global.css
      types/
        api.ts
        common.ts
      ui/
        button/
        input/
        select/
        dialog/
        data-table/
        upload-field/
        empty-state/
        page-header/

    entities/
      user/
      asset/
      transaction/
      service/

    features/
      auth/
      two-factor-auth/
      change-email/
      change-password/
      nickname/
      notification-actions/
      upload-proof/
      currency-select/
      amount-input/

    processes/
      fund-flow/
        deposit/
        withdraw/
        convert/
      trust-application/

    widgets/
      app-header/
      app-sidebar/
      mobile-tabbar/
      asset-summary/
      service-grid/
      transaction-detail/

    pages/
      auth/
      dashboard/
      assets/
      deposit/
      withdraw/
      convert/
      transactions/
      trust/
      services/
      settings/
      messages/

  tests/
  docs/
```

## 6. 分层职责

### `app`
负责应用启动、路由注册、全局 provider、布局和全局初始化。

允许：
- 注册 router、pinia、i18n。
- 配置路由守卫。
- 挂载全局 provider。
- 初始化登录态和自动登出。

禁止：
- 写具体业务逻辑。
- 直接调用业务 API。

### `shared`
纯公共层，不依赖业务。

适合放：
- 请求 client。
- 基础 UI 组件。
- 通用 hooks。
- 通用类型。
- 日期、金额、校验工具。
- design tokens。

禁止：
- 引入 `features`、`entities`、`pages`。
- 写 BNP 特定业务流程。

### `entities`
领域实体层，描述稳定业务对象。

例如：
- `user`
- `asset`
- `transaction`
- `service`

适合放：
- entity type。
- entity API。
- entity formatter。
- entity enum。
- 简单 entity store。

### `features`
用户动作层。

例如：
- 登录
- 发送验证码
- 修改邮箱
- 上传凭证
- 选择币种
- 输入金额

一个 feature 应尽量小，围绕一个明确动作。

### `processes`
长流程层。

适合放：
- 充值流程
- 提现流程
- 资产转换流程
- 信托申请 9 步流程

这些流程通常会组合多个 feature 和 entity。

### `widgets`
页面区块层。

例如：
- 顶部导航
- 资产摘要
- 服务入口宫格
- 交易详情弹窗

### `pages`
路由页面层。

要求：
- 页面尽量薄。
- 只负责布局、调用 process/widget、处理 route params/query。
- 不直接写复杂业务规则。

## 7. API 层设计

### 目标
统一旧项目的多套请求方式。

旧项目问题：
- `src/service/api/auth.ts`
- `src/api/modules/*.ts`
- `src/service/request`
- `src/utils/request`

新项目只保留一套：

```text
shared/api/http-client.ts
shared/api/upload-client.ts
entities/*/api.ts
features/*/api.ts
processes/*/api.ts
```

### 请求返回规范

建议统一包装：

```ts
export interface ApiResponse<T> {
  code: number;
  status: 'success' | 'error' | string;
  message?: string;
  data: T;
}
```

### API 文件示例

```ts
// entities/asset/api.ts
import { http } from '@/shared/api/http-client';
import type { AssetListResponse } from './types';

export function getAssetList() {
  return http.get<AssetListResponse>('/webapi/asset/list');
}
```

### Adapter 规则

后端字段可以保持旧格式，但进入业务前要转换。

```ts
export function normalizeAsset(raw: AssetRaw): Asset {
  return {
    symbol: raw.symbol,
    availableAmount: Number(raw.use_amount ?? 0),
    displayName: raw.symbol
  };
}
```

## 8. 状态管理设计

### Pinia 只存这些
- 登录态。
- 当前用户。
- 跨页面共享状态。
- 需要持久化的流程草稿。
- 全局配置。

### 不放进 Pinia 的内容
- 单个表单的临时输入，优先用 composable。
- loading 状态，优先局部管理。
- 上传进度，除非跨页面展示。
- 弹窗开关，优先局部管理。

### 示例

```text
features/auth/model/auth.store.ts
processes/fund-flow/deposit/model/deposit-draft.store.ts
processes/trust-application/model/trust-draft.store.ts
```

## 9. 路由与权限设计

### 路由 meta 建议

```ts
interface AppRouteMeta {
  title: string;
  public?: boolean;
  requiresAuth?: boolean;
  permissions?: string[];
  hideInMenu?: boolean;
  layout?: 'blank' | 'app';
}
```

### 权限规则
- `public=true` 页面无需登录。
- `requiresAuth=true` 页面必须登录。
- 登录页已登录时跳首页。
- 登录失效统一跳登录，并保留 redirect。
- 业务权限不要散落在页面里，统一写成 guard 或 feature-level guard。

### 路由迁移注意
- 不建议继续用 `constant` 表达是否需要登录，语义不清晰。
- 旧路由 path 可以保留，降低后端、用户书签、外部链接迁移成本。

## 10. UI 与设计系统

### 视觉方向
- 金融类产品。
- 稳重、清晰、专业。
- 信息密度适中。
- 桌面端优先，同时兼容移动端资金流和信托表单。

### 禁止
- 照搬旧项目红色大面积背景。
- 页面里大量写死 px 和颜色。
- 同一按钮、表单、卡片多种样式。
- 页面级 SCSS 上千行。

### Design Tokens

建议先定义：

```css
:root {
  --color-brand: #991e23;
  --color-brand-hover: #a8323d;
  --color-text-primary: #1f2329;
  --color-text-secondary: #646a73;
  --color-border: #dcdfe6;
  --color-surface: #ffffff;
  --color-background: #f6f7f9;

  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 8px;

  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-6: 24px;
}
```

### UI 组件分层

基础组件：
- `BaseButton`
- `BaseInput`
- `BaseSelect`
- `BaseDialog`
- `BaseDataTable`
- `BaseUploadField`
- `BaseEmptyState`
- `BasePageHeader`

业务组件：
- `AmountInput`
- `CurrencySelect`
- `ProofUploader`
- `TermsAgreement`
- `TransactionStatusTag`
- `BillTypeSelect`
- `TrustStepShell`
- `CountryRegionField`

页面组合：
- `DepositFlow`
- `WithdrawFlow`
- `TrustApplicationFlow`
- `TransactionRecordPage`

## 11. 表单设计规范

### 表单模型
每个复杂表单必须有：

```text
types.ts
schema.ts 或 rules.ts
use-form.ts
```

示例：

```text
processes/fund-flow/deposit/
  types.ts
  rules.ts
  use-deposit-form.ts
```

### 校验规则
- 必填规则集中放在 `rules.ts`。
- 条件必填必须有单测。
- 金额规则必须统一，不能散落多个页面。

### 金额输入
旧项目 `v-amount-input` 要迁移为正式组件或 composable：

```text
features/amount-input/
  AmountInput.vue
  use-amount-input.ts
  amount.rules.ts
```

## 12. 业务模块新设计建议

### 认证

```text
features/auth/
  api.ts
  types.ts
  model/auth.store.ts
  ui/LoginForm.vue
  ui/RegisterForm.vue
  ui/ResetPasswordForm.vue
  ui/SecondFactorForm.vue
  lib/auth-token.ts
```

保留旧功能：
- 密码登录。
- 2FA 二次登录。
- 注册审批状态。
- 忘记密码。
- 忘记 2FA。
- 自动登出。

### 资产

```text
entities/asset/
  api.ts
  types.ts
  model/use-assets.ts
  ui/AssetCard.vue
  ui/AssetSummary.vue
```

### 充值 / 提现 / 转换

统一放入：

```text
processes/fund-flow/
  shared/
    types.ts
    fund-flow.enums.ts
    amount.rules.ts
    ui/CurrencyStep.vue
    ui/AmountStep.vue
    ui/ProofStep.vue
    ui/SuccessResult.vue
  deposit/
  withdraw/
  convert/
```

资金流的共同点：
- 选择币种。
- 输入金额。
- 显示手续费。
- 勾选条款。
- 上传凭证。
- 提交后进入成功页。

差异点用配置解决，不复制页面。

### 记录

```text
pages/transactions/
  TransactionListPage.vue
features/transaction-record/
  api.ts
  types.ts
  enums.ts
  use-transaction-list.ts
  use-monthly-statement.ts
widgets/transaction-detail/
  TransactionDetailDialog.vue
```

重点：
- 状态枚举集中。
- 打印/月结单生成从页面抽离。
- PC 表格与移动卡片共享数据模型。

### 信托

```text
processes/trust-application/
  api.ts
  types.ts
  enums.ts
  model/trust-draft.store.ts
  rules/
    step1.rules.ts
    step2.rules.ts
  steps/
    IdentityStep.vue
    ContactAddressStep.vue
    TaxStep.vue
    EmploymentStep.vue
    AssetSourceStep.vue
    RiskPurposeStep.vue
    SignatureStep.vue
    DocumentsStep.vue
    SupportingDocumentsStep.vue
  ui/
    TrustStepShell.vue
    TrustProgress.vue
```

重点：
- 不迁移两套 step。
- 每步字段和规则分开。
- 上传、签名、地址组件独立。
- `trustSubmit` / `afterPayment` 真实规则先人工确认。

### 服务

```text
entities/service/
  api.ts
  types.ts
features/service-list/
  use-service-list.ts
pages/services/
  ServiceListPage.vue
```

重点：
- PC/Mobile 不要两套逻辑。
- `v-html` 需要 DOMPurify 或服务端安全保证。

### 设置

```text
pages/settings/
features/change-email/
features/change-password/
features/two-factor-auth/
features/update-nickname/
features/login-history/
```

设置页只做模块导航。

### 消息 / 通知

```text
pages/messages/
features/notification-actions/
  api.ts
  types.ts
  use-notification-list.ts
```

保留旧功能：
- 通知列表。
- 全部标记已读。
- 全部删除。
- 未读数展示。

## 13. 静态资源策略

旧项目资源不要全量复制。

迁移步骤：
1. 从 `migration_inventory.md` 找到实际使用资源。
2. 判断新 UI 是否还需要。
3. 能用图标组件替代的，不迁移图片。
4. 品牌 logo 单独进入 `shared/assets/brand`。
5. 业务图标进入对应 feature 或统一 icon set。

建议：

```text
src/shared/assets/brand/
src/shared/assets/illustrations/
src/features/fund-flow/assets/
src/processes/trust-application/assets/
```

## 14. 文案与多语言

旧项目问题：
- `zh-cn`、`zh-hk`、`en-us` 中存在不少繁体/英文混杂。
- 很多文案直接写在 Vue 页面中。

新项目建议：
- 路由标题、按钮、表单 label、错误提示进入 i18n。
- 法务静态页可以先 Markdown 化。
- 表单校验提示统一管理。

目录建议：

```text
src/shared/i18n/
  zh-hk.ts
  zh-cn.ts
  en-us.ts
```

## 15. 测试策略

### 单测优先覆盖
- 金额输入规则。
- 手续费计算。
- 汇率转换。
- 信托 step 校验。
- API adapter。
- auth token 存取。

### E2E 冒烟优先覆盖
- 登录。
- 2FA 登录。
- 首页进入资产。
- 充值 HKD Bank。
- 提现 USDT。
- 交易记录详情。
- 信托 step 前两步。

## 16. 第一阶段 MVP 范围

建议第一阶段只做：

1. 新项目初始化。
2. 基础 layout。
3. 登录页。
4. 登录接口与 token 管理。
5. 路由守卫。
6. 首页。
7. 资产摘要接口。
8. 基础 UI tokens 和基础组件。

第一阶段验收标准：
- `pnpm dev` 可运行。
- `pnpm typecheck` 通过。
- `pnpm lint` 通过。
- 可以登录、退出、刷新保持登录态。
- 登录后能进入首页。
- 首页能拉取用户信息和资产摘要。

## 17. 后续执行顺序

1. 创建 `bnp-web-next`。
2. 初始化工程工具链。
3. 建立目录结构。
4. 建立 design tokens 和基础 UI。
5. 建立 typed API client。
6. 迁移认证模块。
7. 迁移首页和资产摘要。
8. 迁移资金流（充值、提现、转换）。
9. 迁移记录。
10. 迁移信托。
11. 迁移服务。
12. 迁移设置。
13. 迁移消息/通知。

## 18. 每个模块迁移验收清单

迁移一个模块前：
- [ ] 已阅读 `migration_inventory.md` 对应模块。
- [ ] 已确认接口字段。
- [ ] 已确认状态枚举。
- [ ] 已确认旧项目哪些逻辑不能照搬。
- [ ] 已确认该功能在旧项目中存在，不是新增功能。

开发中：
- [ ] 页面层只做编排。
- [ ] API 有类型。
- [ ] 表单字段有类型。
- [ ] 条件校验集中。
- [ ] 状态枚举集中。
- [ ] 组件职责单一。

完成后：
- [ ] typecheck 通过。
- [ ] lint 通过。
- [ ] 手动走通主流程。
- [ ] 和旧项目功能清单逐项对照。
- [ ] 更新 `progress.md`。
- [ ] 确认没有新增旧项目中不存在的功能。
