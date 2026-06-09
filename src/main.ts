import { createApp } from 'vue'
import App from '@/app/App.vue'
import { setupTheme } from '@stores/theme'

// 先导入 Element Plus 的样式
import 'element-plus/dist/index.css'

// 再导入我们的自定义样式（包含 CSS 变量覆盖）
import '@/styles/main.css'

// 引入 Element Plus
import ElementPlus from 'element-plus'

// 引入 Element Plus 图标
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

const app = createApp(App)

// 全局注册 Element Plus
app.use(ElementPlus)

// 全局注册所有图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

setupTheme()
app.mount('#app')
