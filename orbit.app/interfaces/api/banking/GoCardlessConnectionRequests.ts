export interface GoCardlessInitiateConnectionRequest {
  institutionId: string
  isMobile: boolean
}

export interface GoCardlessInitiateConnectionResponse {
  authorizationUrl: string
  requisitionId: string
}

export interface GoCardlessCompleteConnectionRequest {
  requisitionId: string
}
