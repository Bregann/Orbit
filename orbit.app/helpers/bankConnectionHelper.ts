import { useQuery } from '@tanstack/react-query'
import { GoCardlessConnectionStatusDto } from '@/interfaces/api/banking/GoCardlessConnectionStatusDto'
import { authApiClient } from './apiClient'
import { QueryKeys } from './QueryKeys'

export const useBankConnectionStatus = () => useQuery({
  queryKey: [QueryKeys.BankConnectionStatus],
  queryFn: async () => {
    const response = await authApiClient.get<GoCardlessConnectionStatusDto>('/api/GoCardless/GetConnectionStatus')

    // authApiClient treats 4xx as success
    if (response.status >= 400) {
      throw new Error('Failed to load bank connections')
    }

    return response.data
  },
})
