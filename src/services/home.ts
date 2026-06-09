import type { AssetOverview, ServiceEntry, UserInfo } from '@/types/common'

export const getUserInfo = async (): Promise<UserInfo> => {
  await new Promise((resolve) => setTimeout(resolve, 300))

  return {
    email: '974838776@qq.com',
    nickname: 'gmc1',
    trust_status: 1,
  }
}

export const getAssetOverview = async (): Promise<AssetOverview> => {
  await new Promise((resolve) => setTimeout(resolve, 300))

  return {
    total: 1234567.89,
    assetList: [
      {
        symbol: 'HKD',
        currency: '港币',
        use_amount: 1850000,
      },
      {
        symbol: 'USD',
        currency: '美元',
        use_amount: 92000,
      },
      {
        symbol: 'GOLD',
        currency: '黄金',
        use_amount: 72.6,
      },
      {
        symbol: 'USDT',
        currency: '数字货币',
        use_amount: 100000,
      },
    ],
  }
}

export const getServiceEntries = (): ServiceEntry[] => {
  return [
    {
      key: 'trust',
      label: '信托',
      icon: '✦',
      requiresTrust: false,
    },
    {
      key: 'service',
      label: '服务',
      icon: '▣',
      requiresTrust: false,
    },
    {
      key: 'investment',
      label: '投资',
      icon: '↗',
      requiresTrust: true,
    },
    {
      key: 'asset',
      label: '资产',
      icon: '▤',
      requiresTrust: false,
    },
    {
      key: 'record',
      label: '记录',
      icon: '◷',
      requiresTrust: false,
    },
    {
      key: 'settings',
      label: '设置',
      icon: '⚙',
      requiresTrust: false,
    },
  ]
}
