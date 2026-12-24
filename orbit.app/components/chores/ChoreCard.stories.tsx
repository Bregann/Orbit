import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import { daysFromNow } from '../../.storybook/dates'
import { ChoreFrequencyType } from '@/interfaces/api/chores/ChoreFrequencyType'
import { ChoreCard } from './ChoreCard'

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
  args: { chore, isDark: false, onComplete: fn(), onEdit: fn(), onDelete: fn() },
} satisfies Meta<typeof ChoreCard>

export default meta
type Story = StoryObj<typeof meta>

export const Upcoming: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Complete Clean the bathroom' }))
    await expect(args.onComplete).toHaveBeenCalledWith(7)

    await userEvent.click(canvas.getByRole('button', { name: 'Edit Clean the bathroom' }))
    await expect(args.onEdit).toHaveBeenCalledWith(chore)

    await userEvent.click(canvas.getByRole('button', { name: 'Delete Clean the bathroom' }))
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
  args: { chore: { ...chore, description: '', lastCompletedAt: null } },
  play: async ({ canvas }) => {
    await expect(canvas.queryByText(/Done:/)).toBeNull()
  },
}

export const Dark: Story = { args: { isDark: true, chore: { ...chore, nextDueDate: daysFromNow(-2) } }, globals: { scheme: 'dark' } }
