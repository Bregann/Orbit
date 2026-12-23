import GoCardlessAppCallbackComponent from '@/components/pages/GoCardlessAppCallbackComponent'
import type { Metadata } from 'next'
import { Suspense } from 'react'

export const metadata: Metadata = {
  title: 'Return to Orbit'
}

export default function GoCardlessAppCallbackPage() {
  return (
    <Suspense>
      <GoCardlessAppCallbackComponent />
    </Suspense>
  )
}
