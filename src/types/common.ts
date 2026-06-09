export type Nullable<T> = T | null

export type UserInfo = {
  email: string
  nickname: string
  trust_status: number
}

export type Asset = {
  symbol: string
  currency: string
  use_amount: number
}

export type AssetOverview = {
  total: number
  assetList: Asset[]
}

export type ServiceEntry = {
  key: string
  label: string
  icon: string
  requiresTrust: boolean
}
