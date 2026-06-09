import type { UserProfile } from '@stores/session'

export type LoginPayload = {
  account: string
  password: string
}

export type LoginResult = {
  token: string
  user: UserProfile
}

export const login = async ({ account, password }: LoginPayload): Promise<LoginResult> => {
  await new Promise((resolve) => window.setTimeout(resolve, 420))

  if (!account.trim() || !password.trim()) {
    throw new Error('请输入账号和密码')
  }

  return {
    token: `mock-token-${Date.now()}`,
    user: {
      id: 'u_001',
      name: account,
      role: '系统管理员',
    },
  }
}
