import { readonly, reactive } from 'vue'

export type ThemeName = 'light' | 'dark'

// 强制使用明亮主题
const getInitialTheme = (): ThemeName => {
  // 始终返回明亮主题，忽略 localStorage 和系统偏好
  return 'light'
}

const internalState = reactive({
  theme: getInitialTheme(),
})

const applyTheme = () => {
  // 始终设置为明亮主题
  document.documentElement.dataset.theme = 'light'
}

export const setupTheme = () => {
  applyTheme()
}

export const useThemeStore = () => {
  const setTheme = (theme: ThemeName) => {
    if (theme !== 'light') return

    // 强制使用明亮主题，忽略传入的参数
    internalState.theme = 'light'
    localStorage.setItem('bnp:theme', 'light')
    applyTheme()
  }

  const toggleTheme = () => {
    // 始终保持在明亮主题
    setTheme('light')
  }

  return {
    state: readonly(internalState),
    setTheme,
    toggleTheme,
  }
}
