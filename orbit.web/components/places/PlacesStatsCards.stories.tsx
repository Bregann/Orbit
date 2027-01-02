import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'
import { visits } from '../../.storybook/places'
import PlacesStatsCards from './PlacesStatsCards'

const meta = {
  component: PlacesStatsCards,
  args: { visits },
} satisfies Meta<typeof PlacesStatsCards>

export default meta
type Story = StoryObj<typeof meta>

/** Two visits to Keswick are one place */
export const WithVisits: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Places Visited').closest('.mantine-Card-root')).toHaveTextContent('Places Visited3')
    await expect(canvas.getByText('Photo Albums').closest('.mantine-Card-root')).toHaveTextContent('Photo Albums2')
  },
}

export const NoVisits: Story = { args: { visits: [] } }
