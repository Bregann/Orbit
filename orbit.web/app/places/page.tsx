import PlacesComponent from '@/components/pages/PlacesComponent'
import { doQueryGet } from '@/helpers/apiClient'
import type { GetPlaceVisitsDto } from '@/interfaces/api/places/GetPlaceVisitsDto'
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query'
import { cookies } from 'next/headers'
import type { Metadata } from 'next'
import { QueryKeys } from '@/helpers/QueryKeys'

export const metadata: Metadata = {
  title: 'Places'
}

export default async function PlacesPage() {
  const queryClient = new QueryClient()
  const cookieStore = await cookies()

  if (cookieStore.has('accessToken')) {
    const cookieHeader = cookieStore
      .getAll()
      .map(c => `${c.name}=${c.value}`)
      .join('; ')

    await queryClient.prefetchQuery({
      queryKey: [QueryKeys.PlaceVisits],
      queryFn: async () => await doQueryGet<GetPlaceVisitsDto>('/api/places/GetPlaceVisits', { headers: { Cookie: cookieHeader } })
    })

    return (
      <HydrationBoundary state={dehydrate(queryClient)}>
        <PlacesComponent />
      </HydrationBoundary>
    )
  }

  return <PlacesComponent />
}
