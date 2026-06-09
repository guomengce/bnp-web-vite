import { readonly, reactive } from 'vue'
import { login as requestLogin } from '@services/auth'

export type UserProfile = {
  id: string
  name: string
  role: string
}

const storedUser = localStorage.getItem('bnp:user')

const internalState = reactive({
  token: localStorage.getItem('bnp:token') ?? '',
  user: storedUser ? (JSON.parse(storedUser) as UserProfile) : null,
  loading: false,
})

export const useSessionStore = () => {
  const login = async (account: string, password: string) => {
    internalState.loading = true

    try {
      const result = await requestLogin({ account, password })

      internalState.token = result.token
      internalState.user = result.user
      localStorage.setItem('bnp:token', result.token)
      localStorage.setItem('bnp:user', JSON.stringify(result.user))
    } finally {
      internalState.loading = false
    }
  }

  const logout = () => {
    internalState.token = ''
    internalState.user = null
    localStorage.removeItem('bnp:token')
    localStorage.removeItem('bnp:user')
  }

  return {
    state: readonly(internalState),
    login,
    logout,
  }
}
