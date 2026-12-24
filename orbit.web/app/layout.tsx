import '@mantine/core/styles.css'
import '@mantine/notifications/styles.css'
import '@mantine/charts/styles.css'
import '@mantine/tiptap/styles.css'
import '@/css/darkErrorColour.css'
import { ColorSchemeScript, MantineProvider, mantineHtmlProps } from '@mantine/core'
import { Notifications } from '@mantine/notifications'
import Providers from './providers'
import { AuthProvider } from '@/context/authContext'
import ClientLayout from '@/components/navigation/ClientLayout'
import NextTopLoader from 'nextjs-toploader'
import { mantineTheme } from '@/helpers/mantineTheme'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: {
    default: 'Orbit',
    template: '%s | Orbit'
  },
  description: 'Your personal life companion'
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" {...mantineHtmlProps}>
      <head>
        <ColorSchemeScript />
      </head>
      <body>
        <NextTopLoader color="#339af0" showSpinner={false} />
        <Providers>
          <AuthProvider>
            <MantineProvider defaultColorScheme="auto" theme={mantineTheme}>
              <Notifications />
              <ClientLayout>
                {children}
              </ClientLayout>
            </MantineProvider>
          </AuthProvider>
        </Providers>
      </body>
    </html>
  )
}
