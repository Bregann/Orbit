export interface GoCardlessConnectionStatusDto {
  hasActiveConnections: boolean
  connections: GoCardlessBankConnectionDto[]
}

export interface GoCardlessBankConnectionDto {
  id: number
  institutionId: string
  institutionName: string
  accountId: string
  accountName: string | null
  status: string
  createdAt: string
  expiresAt: string
  daysUntilExpiry: number
  isExpiringSoon: boolean
  lastSuccessfulSync: string | null
  lastSyncError: string | null
}
