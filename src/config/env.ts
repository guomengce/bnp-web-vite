export const appEnv = {
  env: import.meta.env.VITE_APP_ENV,
  title: import.meta.env.VITE_APP_TITLE,
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL,
} as const
