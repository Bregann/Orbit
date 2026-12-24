import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'
import StatCard from './StatCard'

const meta = {
  component: StatCard,
  args: { title: 'Money In', amount: 2450.5 },
} satisfies Meta<typeof StatCard>

export default meta
type Story = StoryObj<typeof meta>

export const MoneyIn: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('£2,450.50')).toBeVisible()
  },
}

export const MoneySpent: Story = { args: { title: 'Money Spent', amount: 1320.99 } }

export const MoneyLeft: Story = { args: { title: 'Money Left', amount: 1129.51 } }

/** Overspent: the amount goes negative */
export const Overspent: Story = {
  args: { title: 'Money Left', amount: -84.2 },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('-£84.20')).toBeVisible()
  },
}

export const Dark: Story = { globals: { scheme: 'dark' } }
