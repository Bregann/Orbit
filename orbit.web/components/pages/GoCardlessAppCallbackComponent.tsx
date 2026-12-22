'use client'

import { Button, Center, Container, Stack, Text, ThemeIcon, Title } from '@mantine/core'
import { IconBuildingBank } from '@tabler/icons-react'
import { useSearchParams } from 'next/navigation'
import { useEffect } from 'react'

// Banks can only return to a web page, so this page passes the result on to the mobile app
export default function GoCardlessAppCallbackComponent() {
  const searchParams = useSearchParams()

  const appParams = new URLSearchParams()
  for (const key of ['ref', 'error']) {
    const value = searchParams.get(key)
    if (value !== null) appParams.set(key, value)
  }
  const appUrl = `orbitapp://bank-connections?${appParams.toString()}`

  // Some browsers block opening an app without a tap, which is what the button is for
  useEffect(() => {
    window.location.href = appUrl
  }, [appUrl])

  return (
    <Container size="sm" py="xl">
      <Center style={{ minHeight: '50vh' }}>
        <Stack align="center" gap="lg">
          <ThemeIcon size={80} radius="xl" variant="light" color="blue">
            <IconBuildingBank size={40} />
          </ThemeIcon>
          <Title order={3}>Almost done</Title>
          <Text c="dimmed" ta="center">
            Go back to the Orbit app to finish connecting your bank.
          </Text>
          <Button component="a" href={appUrl} size="md">
            Open Orbit
          </Button>
        </Stack>
      </Center>
    </Container>
  )
}
