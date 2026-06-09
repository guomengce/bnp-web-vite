# BNP Admin 旧项目功能清单与新项目迁移说明

## 0. 总览

### 技术与工程现状
- 旧项目技术栈：Vue 3、Vite 5、TypeScript、Element Plus、UnoCSS、Pinia、Vue Router、elegant-router。
- 主要业务目录：`src/views`、`src/api/modules`、`src/service/api`、`src/store/modules`、`src/components`、`src/layouts`。
- 路由来源：`src/router/elegant/routes.ts` 为 elegant-router 生成路由；`src/router/routes/index.ts` 将 `meta.constant` 拆成常量路由和鉴权路由。
- 权限机制：登录态主要依赖 `localStg.get('token')`、`sessionStorage.Authorization`、`localStorage.user`；非 `meta.constant` 路由需要登录。
- 菜单入口：路由 meta 中部分菜单可见，但当前主导航主要由 `src/layouts/modules/global-header/index.vue` 手写：我的账号、通知、登出。
- API 现状：认证接口在 `src/service/api/auth.ts`，多数业务接口在 `src/api/modules/*.ts`，请求层有 `src/service/request` 与 `src/utils/request` 两套。
- 全局规则：金额输入使用 `v-amount-input` 指令，默认 2 位小数，USDT 提现用 6 位；上传图片/PDF 大多走 `commonAPI.uploadTokenPicture`。

### 新项目迁移总原则
- 旧项目只读，作为功能规格、接口契约和验收基准。
- 新项目先建立路由、请求、状态、设计系统、基础组件，再迁移业务页面。
- API 必须统一到 typed client + adapter 层，不要继续 `service/api`、`api/modules`、`utils/request` 多套并存。
- 页面层只做编排，复杂逻辑下沉到 `features/*`、`entities/*`、`processes/*`。
- 所有状态枚举和业务字典集中管理，避免散落在页面函数里。

## 1. 登录 / 注册 / 找回密码

### 页面入口
- `/login/:module?`
- `/login/pwd-login`
- `/login/code-login`
- `/login/register`
- `/login/reset-pwd`
- `/login/forget-2fa`
- `/login/register-success`
- `/password-reset?token=&email=`
- `/email-reset?token=&email=`

### 页面文件
- `src/views/_builtin/login/index.vue`
- `src/views/_builtin/login/modules/pwd-login.vue`
- `src/views/_builtin/login/modules/code-login.vue`
- `src/views/_builtin/login/modules/register.vue`
- `src/views/_builtin/login/modules/reset-pwd.vue`
- `src/views/_builtin/login/modules/forget-2fa.vue`
- `src/views/_builtin/login/modules/register-success.vue`
- `src/views/password-reset/index.vue`
- `src/views/email-reset/index.vue`

### 相关接口
- `POST /webapi/login`：邮箱 + 密码登录。
- `POST /webapi/second_login`：Google 2FA 二次登录。
- `POST /webapi/send_email`：发送邮箱验证码，`type` 包括 `register`、`forgetPassword`、`forget2fa`、`changeEmail`。
- `POST /webapi/send_sms`：发送短信验证码，当前代码中较少使用。
- `POST /webapi/register`：注册。
- `POST /webapi/forgetPassword`：忘记密码。
- `POST /webapi/forgetGoogleKey`：忘记/重置 2FA。
- `GET /webapi/logout`：登出。
- `POST /pubapi/refreshToken`：刷新 token。

### 主要字段
- 登录：`email`、`password`。
- 二次登录：`google_code`。
- 注册：`nickname`、`email`、`code`、`password`、`confirm_pass`。
- 忘记密码：`email`、`code`、`password`、`confirmPassword`。
- 忘记 2FA：`email`、`code`、上传凭证 `picture_path`。
- 邮箱重置页：`email`、`new_email`、`code`。
- 密码重置页：`email`、`token`、`password`、`confirmPassword`。

### 用户操作流程
- 密码登录：输入邮箱和密码 -> 调用登录接口 -> 如果返回 `google_verify`，暂存 accessToken 并进入 2FA 页面；否则写入 token 和用户信息并跳转原 redirect 或首页。
- 2FA 登录：输入 `google_code` -> 调用二次登录接口 -> 写入 token、refreshToken、用户信息 -> 跳转。
- 注册：输入昵称、邮箱、验证码、密码、确认密码 -> 发送验证码 type=`register` -> 提交注册 -> `AccountApproval=0` 进入注册成功/等待客服页；`AccountApproval=1` 直接回登录。
- 忘记密码：输入邮箱 -> 发送验证码 type=`forgetPassword` -> 输入验证码和新密码 -> 成功后回登录。
- 忘记 2FA：输入邮箱 -> 发送验证码 type=`forget2fa` -> 上传凭证 -> 提交 `forgetGoogleKey` -> 成功后回登录。
- 登出：头部点击登出 -> 确认弹窗 -> 调用登出 -> 清 token、user、tab、route store -> 回登录。
- 自动登出：登录后非 `/login` 页面，5 分钟无操作自动登出并跳转登录。

### 业务规则 / 权限判断
- 登录态需同时满足 token、`sessionStorage.Authorization`、`localStorage.user`。
- 登录页已登录时跳转 root。
- 非 `meta.constant` 路由需要登录；无 token 跳登录并携带 redirect。
- 登录接口返回 `code === 4333` 时跳注册成功页。
- 注册页有条款和隐私政策链接。

### 状态枚举
- 登录模块：`pwd-login`、`code-login`、`register`、`reset-pwd`、`forget-2fa`、`register-success`。
- 注册审批：`AccountApproval=0` 需要客服/审批；`AccountApproval=1` 可直接登录。
- Google 验证：`google_verify=true` 进入二次登录。

### 依赖组件 / 静态资源
- Element Plus 表单、输入框、按钮。
- `src/assets/imgs/logo.png`、`logo-bg.png`、`phone.png`。
- `src/components/header-page/index.vue` 在部分独立页中做面包屑。

### 迁移注意事项
- 认证数据存储要重新设计，避免 token 同时散落在 local/session/custom storage。
- 2FA、注册审批和 redirect 行为必须保留。
- 邮件验证码的 `type` 是后端契约，必须保持。
- 自动登出要做成 app-level feature，并加入可配置超时时间。

## 2. 首页

### 页面入口
- `/home`

### 页面文件
- `src/views/home/index.vue`

### 相关接口
- `GET /webapi/sets/userinfo`：用户信息、信托状态。
- `GET /webapi/asset/list`：资产列表与总资产。

### 主要字段
- 用户：`email`、`nickname`、`trust_status` 等。
- 资产：`total`、`assetList`、`currency/symbol`、`use_amount`。
- 首页服务入口：信托、服务、投资、资产、记录、设置等。

### 用户操作流程
- 进入首页 -> 拉取用户信息与资产列表 -> 展示邮箱、总资产、前 4 个资产卡片。
- 点击眼睛按钮显示/隐藏资产金额。
- 点击服务宫格跳转对应页面。
- 点击信托/投资等受限入口时，根据 `trust_status` 判断是否允许。

### 业务规则 / 权限判断
- 访问首页需要登录。
- `trust_status != 1` 时，部分入口提示“未通過信託認證!”。

### 状态枚举
- `trust_status` 当前可见判断：`1` 表示已通过信托认证；其他值受限。完整枚举见信托模块。

### 依赖组件 / 静态资源
- 首页图标：`award.png`、`service.png`、`inver.png`、`asset.png`、`record.png`、`set.png`、`change.png` 等。
- `useAssetStore`、`useSettingStore`。

### 迁移注意事项
- 首页服务入口不要硬编码在页面中，建议迁到 `features/home/config.ts`。
- 金额隐藏、资产摘要、服务入口应拆成小组件。
- 信托权限提示需要统一成 route guard 或 feature guard。

## 3. 资产

### 页面入口
- `/asset`
- `/card` 当前存在银行卡/卡片相关页面，但功能较轻。

### 页面文件
- `src/views/asset/index.vue`
- `src/views/card/index.vue`
- `src/views/card/index1.vue`

### 相关接口
- `GET /webapi/asset/list`：资产列表。
- `GET /webapi/asset/getConvertRate`：可转换汇率列表。
- `GET /webapi/asset/currentRate`：两币种当前汇率。
- `POST /webapi/asset/convert`：资产转换。
- `GET /webapi/asset/assetDetails`：某币种余额详情。
- `GET /webapi/sets/userinfo`：用户信托状态。

### 主要字段
- 资产列表：`symbol/currency`、`use_amount`、`total`。
- 转换：`from_symbol`、`to_symbol`、`from_number`、`to_number`、`rate`、`rate_type`。
- 资产入口：提取指示 `/withdraw/main`、增值指示 `/deposit/main`。

### 用户操作流程
- 进入资产页 -> 拉资产列表和转换汇率 -> 展示总资产与资产卡片。
- 显示/隐藏余额。
- 点击“提取指示”或“增值指示”进入资金流。
- 资产转换在旧项目里主要由 `/trans/main` 承接。

### 业务规则 / 权限判断
- 进入提取可能检查 `trust_status`，未通过提示。
- 金额显示需要全局 `$formatNumber`。

### 状态枚举
- 资产转换 `rate_type`：`1` 正向汇率，`2` 反向汇率。

### 依赖组件 / 静态资源
- `asset.png`、`logo.png`、卡片图 `card1.png/card2.png/card3.png`。
- `useAssetStore`。

### 迁移注意事项
- 资产列表、资金入口、资产转换应拆为不同 feature。
- `assetStore` 里同时含资产列表、转换和充值方法，迁移时需拆分。

## 4. 充值

### 页面入口
- `/deposit/main`
- `/deposit/fps`
- `/deposit/bank`
- `/deposit/cash`
- `/deposit/usdt`
- `/deposit/success`
- `/tips-page/deposit-gold?type=黃金`

### 页面文件
- `src/views/deposit/main/index.vue`
- `src/views/deposit/FPS/index.vue`
- `src/views/deposit/FPS/modules/amount.vue`
- `src/views/deposit/FPS/modules/form.vue`
- `src/views/deposit/bank/index.vue`
- `src/views/deposit/bank/modules/amount.vue`
- `src/views/deposit/bank/modules/form.vue`
- `src/views/deposit/cash/index.vue`
- `src/views/deposit/usdt/index.vue`
- `src/views/deposit/success/index.vue`
- `src/views/tips-page/deposit-gold/index.vue`

### 相关接口
- `GET /webapi/asset/list`：选择充值币种。
- `GET /pubapi/bankSelector?type=`：银行/FPS 收款信息。
- `POST /webapi/uploadPicture`：登录态上传凭证。
- `POST /webapi/asset/fiatDeposit`：法币充值提交。
- `GET /webapi/getUsdtAddress`：USDT 充值地址。

### 主要字段
- 选择币种：`depositSymbol`，存入 `localStorage.depositSymbol`。
- 金额：`formModel.number`、`amount`。
- FPS：`fpsOrBankId`、`fpsCode`、`fpsName`、`swift_code`。
- Bank：`bank_name`、`bank_code`、`bank_account`、`bank_account_name`、`swift_code`。
- 上传：`avatar`、`idCardPicture`、`picture_path`。
- 提交：`type`、`symbol`、`number`、`fpsOrBankId`、`picture_path`。
- USDT：网络/链 `network`、充值地址、二维码/复制信息、币种说明 `notes`。

### 用户操作流程
- 充值主页：选择币种 -> 根据币种显示支持方式。
- HKD：可选 FPS、银行、现金。
- USD：可选银行、现金。
- GOLD：跳提示页，要求到公司办理。
- USDT：跳 USDT 充值页，获取地址和网络信息。
- FPS/银行：先输入金额 -> 下一步选择收款账户 -> 上传凭证 -> 勾选条款 -> 提交。
- 现金：展示“请到本公司办理增值业务”提示。
- 成功：提交成功后跳 `/deposit/success`。

### 业务规则 / 权限判断
- 金额必须大于 0 才能下一步。
- 提交前必须勾选“本人聲明已閱讀及同意遵守以下條款及細則”。
- Bank selector 类型：HKD 对应 `type=2`，USD 对应 `type=3`；FPS 使用单独 type。
- 上传凭证类型为 `deposit_priceture`。
- 成功条件代码中使用 `res.code === 2000`。

### 状态枚举
- 充值方式提交 `type`：`1=FPS`、`2=银行`。
- 充值步骤 `activeTab`：`1=金额输入`、`2=表单确认`。
- 支持币种分支：`HKD`、`USD`、`USDT`、`GOLD`。

### 依赖组件 / 静态资源
- `src/store/modules/deposit/index.ts`
- `src/store/modules/global/index.ts`
- `Breadcrumb`、`SelfSelect`、Element Plus Upload/Form。
- `fps.png`、`bank.png`、`cash.png`、`phone.png`、`pdf.png`。

### 迁移注意事项
- FPS 和 Bank 的 amount/form 页面高度重复，应抽成 `DepositAmountStep`、`DepositProofForm`。
- 上传逻辑不要在 store 内创建 axios 实例，应统一走 upload service。
- `deposit_priceture` 拼写疑似后端契约，迁移时先保持，再人工确认是否可修正。
- `localStorage.depositSymbol` 是跨页面状态，建议新项目改为 route query 或 Pinia 持久化插件。

## 5. 提现

### 页面入口
- `/withdraw/main`
- `/withdraw/bank`
- `/withdraw/cash`
- `/withdraw/bill`
- `/withdraw/usdt`
- `/withdraw/success`
- `/tips-page/with-gold?type=黃金`

### 页面文件
- `src/views/withdraw/main/index.vue`
- `src/views/withdraw/bank/index.vue`
- `src/views/withdraw/bank/modules/hkd.vue`
- `src/views/withdraw/bank/modules/usd.vue`
- `src/views/withdraw/cash/index.vue`
- `src/views/withdraw/bill/index.vue`
- `src/views/withdraw/usdt/index.vue`
- `src/views/withdraw/success/index.vue`
- `src/views/tips-page/with-gold/index.vue`

### 相关接口
- `GET /webapi/asset/list`：选择提现币种。
- `POST /webapi/asset/fiatWithdraw`：法币提现/缴费账单。
- `POST /webapi/asset/virtualWithdraw`：虚拟币提现。
- `GET /webapi/getUsdtUserAsset`：USDT 链和余额。
- `GET /webapi/getSet`：系统设置，账单页获取提示/配置。
- `POST /webapi/uploadPicture`：上传账单凭证。

### 主要字段
- 选择币种：`withdrawSymbol`，存入 `localStorage.withdrawSymbol`。
- 金额：`number`。
- 银行：`bank_name`、`bank_code`、`bank_account`、`bank_account_name`、`swift_code`。
- 手续费：`fee`、`calculatedFee`、`calculatedFeeUSDT`、`actualAmount`。
- 账单：`pay_bill_type`、`bill_other_desc`、`reference_code`、`voucher_img/idCardPicture`。
- USDT：`coin_key`、`address`、`number`、`balance`。

### 用户操作流程
- 提现主页：选择币种 -> 根据币种显示支持方式。
- HKD/USD：可选银行提现、现金提现、缴费账单。
- USDT：进入 USDT 提现页，选择网络、填写地址和金额。
- GOLD：跳线下办理提示页。
- 银行提现：填写金额、银行名称/代码/账号/户名/Swift Code，勾选条款，提交。
- 账单缴费：选择账单类型，其他类型需填写说明，填写收款账户详情、金额、参考编号、上传凭证，勾选条款，提交。
- 现金提现：展示“请到本公司办理提取业务”提示。
- 成功：普通提现显示“提取指示已提交成功”；账单缴费 `query.type=1` 显示“繳費賬單指示已提交成功”。

### 业务规则 / 权限判断
- 未选择币种时提示“请选择充值币种！”。
- 提交前必须勾选条款。
- 账单类型为 `8` 时，`bill_other_desc` 必填。
- 账单提交要求 `pay_bill_type` 和凭证图片完整。
- 银行提现 `pay_type=2`；账单缴费 `pay_type=5`。
- 成功条件使用 `res.code === 2000`。

### 状态枚举
- 支付方式 `pay_type`：`0=虚拟币`、`1=转数快`、`2=银行转账`、`3=现金`、`4=转换`、`5=缴付账单`、`6=内部转账`。
- 账单类型 `pay_bill_type`：`1=物业租金`、`2=水电煤单`、`3=保险费`、`4=学费`、`5=税费`、`6=汽车还款`、`7=信用卡还款`、`8=其他`。
- 支持币种分支：`HKD`、`USD`、`USDT`、`GOLD`。

### 依赖组件 / 静态资源
- `src/store/modules/withdraw/index.ts`
- `pay-bill.png`、`bank.png`、`cash.png`、`phone.png`。
- Element Plus Form、Upload、Select。

### 迁移注意事项
- HKD/USD 银行提现页面差异很小，应抽同一个 `BankWithdrawForm`，通过币种配置控制字段。
- `calculatedFeeUSDT` 注释说保留 8 位，但实际 `toFixed(6)`，需人工确认。
- 提现和充值共享大量金额、币种、条款、上传逻辑，建议统一到 `processes/fund-flow`。

## 6. 转账 / 转换

### 页面入口
- `/trans/main`
- `/trans/success`

### 页面文件
- `src/views/trans/main/index.vue`
- `src/views/trans/success/index.vue`

### 相关接口
- `GET /webapi/asset/list`：可选币种。
- `GET /webapi/asset/assetDetails`：获取币种余额。
- `GET /webapi/asset/currentRate`：获取转换汇率。
- `POST /webapi/asset/convert`：确认转换。

### 主要字段
- `from`、`to`：转出/转入币种。
- `from_number`、`to_number`：转出/转入数量。
- `fromSymbolBalance`、`toSymbolBalance`：余额展示。
- `rate`、`rate_type`：汇率与方向。

### 用户操作流程
- 选择转出币种 -> 获取余额。
- 选择转入币种 -> 获取余额和汇率。
- 输入转出或转入金额 -> 根据汇率计算另一侧金额。
- 点击切换图标交换币种。
- 点击确认转换 -> 成功跳 `/trans/success`。

### 业务规则 / 权限判断
- 金额输入使用 `v-amount-input`。
- 转出/转入币种不能冲突，汇率方向需要随币种交换更新。

### 状态枚举
- `rate_type=1`：`1 from = rate to`。
- `rate_type=2`：`rate from = 1 to`。

### 依赖组件 / 静态资源
- `change-trans.png`。
- `useAssetStore`。

### 迁移注意事项
- 这是资产转换，不一定是用户间转账，新项目命名建议用 `Convert` 或 `Exchange`，避免误导。
- 汇率计算必须补单元测试。

## 7. 记录

### 页面入口
- `/record`

### 页面文件
- `src/views/record/index.vue`
- `src/views/record/modules/detail.vue`

### 相关接口
- `GET /webapi/asset/record`：交易记录列表。
- `GET /webapi/asset/recordInfo?id=`：记录详情。
- `GET /webapi/asset/monthlyBill`：月结单数据。

### 主要字段
- 筛选：`account_type_id`、`selectedYear`、`selectedMonth`、`page`、`size`。
- 列表：`id`、`order_number`、`type`、`pay_type`、`audit_status`、`amount`、`fee`、`total`、`symbol`、`f_symbol`、`rate`、`rate_type`、`created_at`。
- 详情：银行信息、链上信息、账单信息、备注、凭证图。

### 用户操作流程
- 进入记录页 -> 拉取交易记录。
- 选择户口/年份/月进行筛选。
- 点击“下载”导出月结单，旧项目生成 HTML 并调用浏览器打印。
- PC 点击“详情”打开详情弹窗；移动端点击卡片打开详情。
- 详情弹窗根据交易类型/支付方式展示银行、链上、账单、凭证等不同区块。

### 业务规则 / 权限判断
- 没有记录显示“暫無交易記錄”。
- 导出需要年份和月份，错误时提示“導出失敗，請稍後重試”。

### 状态枚举
- `audit_status`：`0=待处理`、`1=完成`、`2=失败`、`3=取消`。
- `type`：`1=增值`、`2=提取`、`3=转换`。
- `pay_type`：`0=虚拟币`、`1=转数快`、`2=银行转账`、`3=现金`、`4=转换`、`5=缴付账单`、`6=内部转账`。
- `pay_bill_type`：`1=物业租金`、`2=水电煤单`、`3=保险费`、`4=学费`、`5=税费`、`6=汽车还款`、`7=信用卡还款`、`8=其他`。
- `rate_type`：`1=正向汇率`、`2=反向汇率`。

### 依赖组件 / 静态资源
- `html2pdf.js` 虽导入，但主要逻辑为新窗口 HTML + `window.print()`。
- `logo.png`。
- Element Plus Table、Dialog、Pagination、Image。

### 迁移注意事项
- `record/index.vue` 约 34 KB，是首批重写重点。
- 导出/打印应从页面中拆出 `statement-generator` 服务。
- 状态枚举必须集中，不要继续在列表和详情各写一份。
- 详情里的 `onUnmounted` 误写成 `addEventListener`，新项目需修正。

## 8. 信托

### 页面入口
- `/trust`
- `/tips-page/trust-form`
- `/tips-page/trust-pending`
- `/preview` 当前存在预览页，需人工确认是否仍在真实流程中使用。

### 页面文件
- `src/views/trust/index.vue`
- `src/views/trust/modules/step1.vue` 至 `step9.vue`
- `src/components/trust/step1.vue` 至 `step9.vue`
- `src/views/tips-page/trust-form/index.vue`
- `src/views/tips-page/trust-pending/index.vue`
- `src/views/preview/index.vue`
- `src/components/signCanvas/index.vue`
- `src/components/mobileSign/index.vue`

### 相关接口
- `GET /webapi/trust/status`：信托状态。
- `GET /webapi/trust/details`：信托详情回显。
- `POST /webapi/trust/submit`：首次提交。
- `POST /webapi/trust/afterPayment`：补交文件。
- `POST /webapi/uploadPicture`：上传身份证明、地址证明、签名、补充文件。
- `GET /webapi/sets/userinfo`：部分 step 中读取用户信托状态、邮箱等。

### 主要字段
- Step 1 身份资料：`name_en`、`name_cn`、`sex`、`nationality`、`date_of_birth`、`identity_type`、`identity_number`、`date_of_issue`、`expiry_date`。
- Step 2 联系地址：`phone_number`、`email`、`country`、`state_province`、`city`、`street`、`detailed_address`、`zip_code`、`mailing_address`。
- Step 3 税务：`tax_region`、`is_tax_code`、`tax_code`、`reason`。
- Step 4 职业：`profession`、`company_name`、`business_nature`、`job_title`、`monthly_salary`、`employer_country`、`employer_state_province`、`employer_city`、`employer_street`、`employer_detailed_address`、`employer_zip_code`、`employer_mailing_address`。
- Step 5 资产来源：`asset_source[]`。
- Step 6 其他资料：`marital_status`、`educational_level`、`is_politician`、`is_sanction`、`purpose`、`purpose_other_desc`。
- Step 7 签名：`sign_img`。
- Step 8 文件：`id_card_front_img`、`id_card_back_img`、`proof_address_img`、`other_file_img`、`second_file_img`。
- Step 9 支持文件：`supporting_documents`。

### 用户操作流程
- 进入信托页 -> 查询 `trust_status` -> 如果待申请进入 9 步表单；否则拉取详情回显。
- 每一步校验必填，通过后点击下一步。
- Step 7 使用签名板生成图片并上传。
- Step 8/9 上传图片或 PDF。
- 首次申请按旧注释应调用 `trustSubmit` 并可进入预览；当前实际 `handleSubmit` 更偏向补交文件 `afterPayment`。
- 已完成/非待申请状态下可进入编辑模式补交第 8 步文件。
- 完成后跳 `/tips-page/trust-pending`。

### 业务规则 / 权限判断
- `trust_status=3`：待申请，显示完整 step 表单。
- `trust_status=0/1/2`：旧注释分别指待审核、通过、审核不通过；当前页面非 3 会拉详情，允许编辑/补交部分文件。
- Step 2：如果 `globalStore.skipStateCity` 为 true，则不要求州省/城市。
- Step 3：`is_tax_code=1` 要求 `tax_region` + `tax_code`；`is_tax_code=2` 要求 `tax_region` + `reason`。
- Step 4：`profession=1` 或 `3` 时，公司、行业、职位、月薪必填。
- Step 5：`asset_source` 至少选择一项。
- Step 6：`purpose=10` 时，`purpose_other_desc` 必填。
- Step 7：签名图片必填。

### 状态枚举
- `trust_status`：`0=待审核`、`1=通过`、`2=审核不通过`、`3=待申请`。
- `is_tax_code`：`1=有税务编号`、`2=无税务编号/需原因`。
- `profession`：至少用到 `1`、`3` 触发雇主信息必填，具体文案需从页面选项人工确认。
- `purpose`：`8=特殊目的信托`、`10=其他信托服务`，其他选项需从 Step 6 补齐。

### 依赖组件 / 静态资源
- `src/store/modules/trust/index.ts`
- `CountryCasca`、`SignaturePad`、`MobileSignaturePad`、Upload、Qrcode/PDF 图标。
- `upload.png`、`uploaded.png`、`no-img.png`、`img-perfect.png`、`no-line.png`、`glass.png`、`pdf.png`。

### 迁移注意事项
- 旧项目同时存在 `src/views/trust/modules` 与 `src/components/trust` 两套 step，当前 `trust/index.vue` 实际加载 `src/components/trust/*`，迁移前需确认两套差异。
- 信托是独立长流程，建议放入 `processes/kyc-trust`，每步一个小 feature。
- `trustSubmit` 和 `afterPayment` 的真实触发条件需要后端/产品确认；旧代码有大段注释逻辑与当前实现不一致。
- 国家/州/城市组件和 `skipStateCity` 规则需单独迁移测试。

## 9. 服务

### 页面入口
- `/service/list`
- `/service/details?id=`
- `/service-det-app?id=`

### 页面文件
- `src/views/service/list/index.vue`
- `src/views/service/list/modules/pc.vue`
- `src/views/service/list/modules/mobile.vue`
- `src/views/service/list/modules/pc copy.vue`
- `src/views/service/details/index.vue`
- `src/views/service-det-app/index.vue`

### 相关接口
- `GET /webapi/service/classify_list`：服务分类。
- `GET /webapi/service/list?cid=&page=&size=`：服务列表。
- `GET /webapi/service/details?id=`：Web 详情。
- `GET /webapi/service/appDetail?id=`：App/空白布局详情。

### 主要字段
- 分类：`id`、分类标题。
- 服务内容：`id`、`title`、`details`。
- 分页：`currentPage`、`pageSize=5`、`total`。

### 用户操作流程
- 进入服务列表 -> 根据屏幕宽度选择 PC 或 Mobile 组件。
- 拉服务分类 -> 默认选中第一个分类 -> 拉列表。
- 切换分类 -> 更新列表。
- 点击服务标题 -> 跳服务详情。
- 详情页根据 `id` 拉详情并用 `v-html` 渲染富文本。

### 业务规则 / 权限判断
- 服务列表需要登录；`service-det-app` 是 blank layout，meta constant 但未 hideInMenu。
- 空列表显示暂无内容。

### 状态枚举
- 无明确枚举；主要是分类 id 和分页。

### 依赖组件 / 静态资源
- `service.png` 背景图。
- `logo.png`、`logo-bg.png`。
- Element Plus Pagination。

### 迁移注意事项
- `pc copy.vue` 疑似废弃副本，不建议迁移。
- 富文本 `v-html` 需要 DOMPurify 或服务端安全保证。
- PC/Mobile 可合并为响应式组件，减少两套逻辑。

## 10. 设置

### 页面入口
- `/settings`
- `/email-reset?token=&email=`
- `/password-reset?token=&email=`

### 页面文件
- `src/views/settings/index.vue`
- `src/views/settings/modules/recommend.vue`
- `src/views/settings/modules/changeEmail.vue`
- `src/views/settings/modules/modifyPass.vue`
- `src/views/settings/modules/verdate2Fa.vue`
- `src/views/settings/modules/loginLog.vue`
- `src/views/email-reset/index.vue`
- `src/views/password-reset/index.vue`

### 相关接口
- `GET /webapi/sets/userinfo`：用户信息，`need_google_token=1` 时返回 2FA 绑定信息。
- `POST /webapi/sets/updateNickName`：修改昵称。
- `POST /webapi/sets/changeEmail`：修改邮箱。
- `POST /webapi/sets/updatePassword`：修改密码。
- `POST /webapi/sets/googleKeySet`：绑定/解绑 2FA。
- `GET /webapi/sets/loginLog`：登录历史。
- `POST /webapi/send_email`：邮箱验证码。

### 主要字段
- 昵称：`nickname`。
- 修改邮箱：`email`、`email_code`。
- 修改密码：`oldPassword`、`newPassword`、`confirmPassword`。
- 2FA：`google_key`、`google_code`、`google_token`、`QRcode`。
- 登录日志：`page`、`size`、列表项字段需人工确认。

### 用户操作流程
- 设置页左侧/顶部切换模块：推荐/昵称、修改邮箱、修改密码、2FA、登录历史。
- 修改昵称：读取当前昵称 -> 编辑 -> 提交 -> 成功更新显示。
- 修改邮箱：输入新邮箱 -> 发送验证码 type=`changeEmail` -> 输入验证码 -> 提交。
- 修改密码：输入旧密码、新密码、确认密码 -> 提交成功后强制登出。
- 2FA：获取 QRcode/key/token 状态 -> 未绑定显示二维码和密钥 -> 输入 Google code -> bind；已绑定输入 code -> unbind；成功后重置登录态。
- 登录历史：分页查看。

### 业务规则 / 权限判断
- 修改密码、绑定/解绑 2FA 成功后会 `authStore.resetStore()`，用户需重新登录。
- 发送邮箱验证码前校验邮箱非空。

### 状态枚举
- 2FA 操作 `type`：`bind`、`unbind`。
- `google_token`：0 未绑定，非 0 已绑定。

### 依赖组件 / 静态资源
- `src/components/qrcode/index.vue`
- `globalStore.handleCopy` 用于复制 2FA key。
- Element Plus Tabs/Form/Table/Pagination。

### 迁移注意事项
- 设置页应按 account profile / security / login history 分组。
- 邮箱、密码、2FA 的验证码和强制登出逻辑要统一。
- 登录日志字段需要对接接口返回样例确认。

## 11. 消息 / 通知

### 页面入口
- `/message`
- 头部导航“通知 / Message”。

### 页面文件
- `src/views/message/index.vue`

### 相关接口
- `GET /webapi/msg/list?page=&size=`：通知列表。
- `GET /webapi/msg/markRead`：全部标记已读。
- `GET /webapi/msg/delete`：全部删除。

### 主要字段
- 分页：`page`、`size`、`total`。
- 消息：`id`、`is_read`、`name_cn`。
- 未读数：`unReadCount`。

### 用户操作流程
- 进入通知页 -> 拉通知列表和未读数。
- 点击“全部已读” -> 确认 -> 标记全部已读 -> 刷新。
- 点击“清空全部” -> 危险确认 -> 删除全部 -> 刷新。
- 分页切换。

### 业务规则 / 权限判断
- 未读数为 0 禁用“全部已读”。
- 消息为空禁用“清空全部”。

### 状态枚举
- `is_read`：0/false 未读，1/true 已读。

### 依赖组件 / 静态资源
- Element Plus Bell/BellFilled 图标。
- `useNotificationStore` 被引入但当前页面主要直接调 API。

### 迁移注意事项
- 通知 store 是否需要保留需确认；当前实现没有充分使用。
- 删除全部是危险操作，新 UI 应保留二次确认。

## 12. 隐私条款 / 用户协议 / 静态页

### 页面入口
- `/privacy-cn`
- `/privacy-en`
- `/tc-cn`
- `/tc-en`
- `/aboutus`
- `/del-page`

### 页面文件
- `src/views/privacy-cn/index.vue`
- `src/views/privacy-en/index.vue`
- `src/views/tc-cn/index.vue`
- `src/views/tc-en/index.vue`
- `src/views/aboutus/index.vue`
- `src/views/del-page/index.vue`

### 相关接口
- 无，均为静态内容。

### 主要字段 / 文案
- 隐私政策：收集信息、使用方式、数据保护、政策修改、联系方式。
- 条款与条件：接受条款、服务内容、用户责任、免责声明、修改条款、联系方式。
- 关于我们：移民资讯、公司秘书服务、优势说明。
- 删除账号说明：引导用户到我的/设置/删除账号相关流程，但旧项目未发现完整删除账号接口。

### 用户操作流程
- 注册页点击“條款和細則”或“私隱政策”进入对应页面。
- 页面使用 blank layout 展示静态文案。

### 业务规则 / 权限判断
- 这些页面 `meta.constant=true`，无需登录。

### 状态枚举
- 无。

### 依赖组件 / 静态资源
- 主要为静态 HTML/CSS。

### 迁移注意事项
- 新项目建议将法务文案放到 CMS、Markdown 或 i18n 文件中，不要写死在 Vue 页面。
- 中英文页面目前不是完整 i18n，而是独立页面；新项目需决定多语言策略。

## 13. 菜单、路由、权限与布局

### 路由入口
- 常量路由：`403`、`404`、`500`、登录、隐私条款、用户协议、关于我们等。
- 鉴权路由：首页、资产、充值、提现、转账、记录、信托、服务、设置、消息等。

### 菜单配置
- `generatedRoutes` 中有 `meta.title`、`titleEN`、`i18nKey`、`icon`、`order`、`hideInMenu`、`constant`。
- 头部导航硬编码在 `global-header/index.vue`：
  - 我的账号 -> `/settings`
  - 通知 -> `/message`
  - 登出 -> `authStore.logout()`
- 首页宫格入口硬编码在 `home/index.vue`。
- 资产页快捷入口硬编码在 `asset/index.vue`。

### 权限判断
- `meta.constant=true` 不需要登录。
- 非 constant 需要 token。
- `to.meta.roles` 支持角色判断，但当前用户角色来自 `authStore.userInfo.roles`，实际业务中未看到充分使用。
- `authStore.isStaticSuper` 支持静态超级角色。

### 迁移注意事项
- 新项目建议建立 `route.meta.requiresAuth`、`route.meta.public`、`route.meta.permissions`，替代 `constant` 语义。
- 菜单、首页入口、资金入口应配置化。
- 角色/按钮权限当前数据结构存在 `roles/buttons`，但业务页面使用少，需要人工确认是否后端将来启用。

## 14. 主要静态资源迁移清单

- 品牌：`logo.png`、`logo-red.png`、`logo-bg.png`、`logo-text.png`、`bnpico.ico`。
- 首页入口：`award.png`、`card.png`、`change.png`、`record.png`、`service.png`、`set.png`、`inver.png`。
- 资金流：`fps.png`、`bank.png`、`cash.png`、`pay-bill.png`、`change-trans.png`、`phone.png`。
- 文件/空状态：`upload.png`、`uploaded.png`、`pdf.png`、`no-img.png`、`img-perfect.png`、`no-line.png`、`glass.png`。
- 卡片：`card1.png`、`card2.png`、`card3.png`。

迁移建议：不要直接全量复制到新项目。先按新 UI 设计确定哪些保留，保留资源统一放入 `src/shared/assets` 或按 feature 放置。

## 15. 新项目迁移优先级建议

### P0：基础工程与认证壳层
- 新项目骨架、路由、布局、请求 client、Pinia、i18n、设计 token。
- 登录、注册、找回密码、2FA、登出、自动登出。
- 原因：没有认证壳层无法验收后续业务。

### P1：首页 + 资产基础 + 全局导航
- 首页、资产列表、总资产隐藏/显示、头部导航、消息入口、设置入口。
- 原因：这是登录后的主路径，也是后续资金流入口。

### P2：充值 / 提现 / 转换资金流
- 统一资金流架构，先做 HKD/USD，再做 USDT/GOLD 特殊分支。
- 原因：业务价值高、重复多，适合沉淀新组件和流程模式。

### P3：交易记录与详情 / 月结单
- 记录列表、筛选、详情、状态枚举、月结单打印。
- 原因：依赖资金流产生数据，且旧页面最大，重写收益很高。

### P4：信托 KYC 长流程
- 9 步表单、上传、签名、回显、补交文件、状态流转。
- 原因：字段多、规则多，建议等基础表单、上传、地址组件成熟后迁移。

### P5：服务、设置、通知、法务静态页
- 服务列表/详情、设置安全项、消息中心、隐私条款/协议/关于我们。
- 原因：相对独立，适合后期并行迁移。

## 16. 可能遗漏但需要人工确认的问题清单

1. `trust_status` 的完整后端枚举和每个状态允许的操作是什么？
2. 信托首次提交到底走 `trustSubmit` 还是当前实际代码中的 `afterPayment`？
3. `/preview` 是否仍是正式信托流程的一部分？
4. `src/views/trust/modules` 和 `src/components/trust` 两套 step 哪一套是最终有效版本？
5. `AccountApproval=0/1` 的产品语义是否准确？是否还有其他值？
6. 登录态是否必须同时写 localStorage、sessionStorage 和 localStg？新项目能否简化？
7. `deposit_priceture` 是否为后端固定字段拼写？
8. Bank selector 的 `type` 值完整枚举是什么？当前只推断 HKD/USD/FPS。
9. 资产币种是否只包含 HKD、USD、USDT、GOLD？是否还有其他币种。
10. 提现手续费小数位：USDT 注释说 8 位，代码实际 6 位，应以哪个为准？
11. 账单类型 `pay_bill_type` 是否只包含 1-8？
12. 月结单接口 `monthlyBill` 返回结构是否固定为 HKD/GOLD/USD/USDT 四类？
13. 服务详情富文本是否可信，是否需要前端消毒？
14. 邮箱验证码接口 `send_email` 的 `type` 是否还有其他业务值？
15. 消息中心是否需要单条已读/删除？旧项目只有全部已读和全部删除。
16. 角色/按钮权限 `roles/buttons` 当前是否真实启用？
17. 是否有删除账号功能的真实接口？旧项目只有删除账号说明页。
18. 多语言策略是否要真正做 i18n，还是继续中/英文独立页面？
19. 是否保留 Element Plus，还是只用 headless/base UI 自建视觉？
20. 旧项目压缩包和 timestamp 文件是否是部署产物，是否需要纳入新项目构建/发布流程？

