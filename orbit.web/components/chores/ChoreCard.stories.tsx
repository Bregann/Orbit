import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn } from 'storybook/test'
import { daysFromNow } from '../../.storybook/dates'
import { ChoreFrequencyType } from '@/interfaces/api/chores/ChoreFrequencyType'
import ChoreCard from './ChoreCard'

const chore = {
  id: 7,
  name: 'Clean the bathroom',
  description: 'Sink, bath, toilet and mirror',
  frequency: ChoreFrequencyType.Weekly,
  customFrequencyDays: null,
  nextDueDate: daysFromNow(3),
  lastCompletedAt: daysFromNow(-4),
  createdAt: daysFromNow(-60),
}

const meta = {
  component: ChoreCard,
  args: { chore, isPending: false, onComplete: fn(), onEdit: fn(), onDelete: fn() },
} satisfies Meta<typeof ChoreCard>

export default meta
type Story = StoryObj<typeof meta>

export const Upcoming: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Complete chore' }))
    await expect(args.onComplete).toHaveBeenCalledWith(7)

    await userEvent.click(canvas.getByRole('button', { name: 'Edit chore' }))
    await expect(args.onEdit).toHaveBeenCalledWith(chore)

    await userEvent.click(canvas.getByRole('button', { name: 'Delete chore' }))
    await expect(args.onDelete).toHaveBeenCalledWith(7)
  },
}

export const Overdue: Story = {
  args: { chore: { ...chore, nextDueDate: daysFromNow(-2) } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/⚠ Due:/)).toBeVisible()
  },
}

/** Never done, with no description */
export const NeverDone: Story = {
  args: { chore: { ...chore, description: '', lastCompletedAt: null, frequency: ChoreFrequencyType.Custom, customFrequencyDays: 10 } },
  play: async ({ canvas }) => {
    await expect(canvas.queryByText(/Last done/)).toBeNull()
  },
}

/** While a change is being saved, every button waits */
export const Saving: Story = {
  args: { isPending: true },
  play: async ({ canvas }) => {
    for (const button of canvas.getAllByRole('button')) {
      await expect(button).toBeDisabled()
    }
  },
}

export const Dark: Story = { args: { chore: { ...chore, nextDueDate: daysFromNow(-2) } }, globals: { scheme: 'dark' } }
