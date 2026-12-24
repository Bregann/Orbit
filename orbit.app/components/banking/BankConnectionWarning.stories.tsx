import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, waitFor } from 'storybook/test'
import { daysFromNow } from '../../.storybook/dates'
import { apiCalls } from '../../.storybook/mocks/apiClient'
import { router } from '../../.storybook/mocks/expoRouter'
import type { GoCardlessBankConnectionDto } from '@/interfaces/api/banking/GoCardlessConnectionStatusDto'
import { BankConnectionWarning } from './BankConnectionWarning'

const connection: GoCardlessBankConnectionDto = {
  id: 1,
  institutionId: 'MONZO_MONZGB2L',
  institutionName: 'Monzo',
  accountId: 'acc-1',
  accountName: 'Current account',
  status: 'Linked',
  createdAt: daysFromNow(-80),
  expiresAt: daysFromNow(10),
  daysUntilExpiry: 10,
  isExpiringSoon: false,
  lastSuccessfulSync: daysFromNow(0),
  lastSyncError: null,
}

const status = (connections: GoCardlessBankConnectionDto[]) => ({
  api: { 'GET /api/GoCardless/GetConnectionStatus': { hasActiveConnections: connections.length > 0, connections } },
})

const meta = {
  component: BankConnectionWarning,
} satisfies Meta<typeof BankConnectionWarning>

export default meta
type Story = StoryObj<typeof meta>

export const Expired: Story = {
  parameters: status([{ ...connection, status: 'Expired', daysUntilExpiry: 0 }]),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole('button', { name: /Monzo has expired/ }))
    await expect(router.push).toHaveBeenCalledWith('/(stack)/bank-connections')
  },
}

export const ExpiringSoon: Story = {
  parameters: status([{ ...connection, daysUntilExpiry: 4, isExpiringSoon: true }]),
  play: async ({ canvas }) => {
    await expect(await canvas.findByText(/expires in 4 day/)).toBeVisible()
  },
}

/** Every connection is fine, so nothing shows */
export const AllConnected: Story = {
  parameters: status([connection]),
  play: async ({ canvas }) => {
    await waitFor(() => expect(apiCalls).toHaveBeenCalledWith('GET', '/api/GoCardless/GetConnectionStatus', undefined))
    await expect(canvas.queryByRole('button')).toBeNull()
  },
}

export const Dark: Story = { parameters: Expired.parameters, globals: { scheme: 'dark' } }
