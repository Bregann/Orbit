import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn } from 'storybook/test'
import { barcelona, visits } from '../../.storybook/places'
import PlacesListCard from './PlacesListCard'

const meta = {
  component: PlacesListCard,
  args: { visits, onSelectVisit: fn() },
} satisfies Meta<typeof PlacesListCard>

export default meta
type Story = StoryObj<typeof meta>

export const WithVisits: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /Barcelona/ }))
    await expect(args.onSelectVisit).toHaveBeenCalledWith(barcelona)

    // Notes are searched as well as names
    await userEvent.type(canvas.getByRole('textbox', { name: 'Search places and notes' }), 'northern')
    await expect(canvas.getAllByRole('button')).toHaveLength(1)
    await expect(canvas.getByRole('button', { name: /Reykjavík/ })).toBeVisible()
  },
}

export const NoVisits: Story = { args: { visits: [] } }

export const Dark: Story = { globals: { scheme: 'dark' } }
