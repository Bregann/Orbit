import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, waitFor } from 'storybook/test'
import { getRouter } from '@storybook/nextjs-vite/navigation.mock'
import { daysFromNow } from '../../.storybook/dates'
import { apiCalls } from '../../.storybook/mocks/apiClient'
import type { GoCardlessBankConnection } from '@/interfaces/api/gocardless/GoCardlessTypes'
import BankConnectionWarning from './BankConnectionWarning'

const connection: GoCardlessBankConnection = {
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
}

const status = (connections: GoCardlessBankConnection[]) => ({
  api: { 'GET /api/gocardless/GetConnectionStatus': { hasActiveConnections: connections.length > 0, connections } },
})

const meta = {
  component: BankConnectionWarning,
} satisfies Meta<typeof BankConnectionWarning>

export default meta
type Story = StoryObj<typeof meta>

export const Expired: Story = {
  parameters: status([{ ...connection, status: 'Expired', daysUntilExpiry: 0 }]),
  play: async ({ canvas, userEvent }) => {
    await expect(await canvas.findByText('Bank connection expired')).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Reconnect' }))
    await expect(getRouter().push).toHaveBeenCalledWith('/settings')
  },
}

export const ExpiringSoon: Story = {
  parameters: status([{ ...connection, daysUntilExpiry: 4, isExpiringSoon: true }]),
  play: async ({ canvas }) => {
    await expect(await canvas.findByText(/expires in 4 day/)).toBeVisible()
  },
}

export const NoBanks: Story = {
  parameters: status([]),
  play: async ({ canvas }) => {
    await expect(await canvas.findByRole('button', { name: 'Connect Bank' })).toBeVisible()
  },
}

/** Every connection is fine, so nothing shows */
export const AllConnected: Story = {
  parameters: status([connection]),
  play: async ({ canvas }) => {
    await waitFor(() => expect(apiCalls).toHaveBeenCalledWith('GET', '/api/gocardless/GetConnectionStatus', undefined))
    await expect(canvas.queryByRole('alert')).toBeNull()
  },
}

export const Dark: Story = { ...Expired, play: undefined, globals: { scheme: 'dark' } }
