import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect, fn } from 'storybook/test'
import { daysFromNow } from '../../.storybook/dates'
import { ChoreFrequencyType } from '@/interfaces/api/chores/ChoreFrequencyType'
import type { ChoreItem } from '@/interfaces/api/chores/ChoreItem'
import { ChoresList } from './ChoresList'

const chore = (id: number, name: string, frequency: ChoreFrequencyType, dueInDays: number): ChoreItem => ({
  id,
  name,
  description: '',
  frequency,
  customFrequencyDays: null,
  nextDueDate: daysFromNow(dueInDays),
  lastCompletedAt: daysFromNow(dueInDays - 7),
  createdAt: daysFromNow(-90),
})

const meta = {
  component: ChoresList,
  args: {
    overdue: [chore(1, 'Hoover downstairs', ChoreFrequencyType.Weekly, -1)],
    upcoming: [chore(2, 'Change the bed', ChoreFrequencyType.Biweekly, 5), chore(3, 'Defrost the freezer', ChoreFrequencyType.SixMonthly, 40)],
    isLoading: false,
    isDark: false,
    onComplete: fn(),
    onEdit: fn(),
    onDelete: fn(),
    onAdd: fn(),
  },
} satisfies Meta<typeof ChoresList>

export default meta
type Story = StoryObj<typeof meta>

export const OverdueAndUpcoming: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Overdue (1)')).toBeVisible()
    await expect(canvas.getByText('Upcoming (2)')).toBeVisible()
  },
}

export const Empty: Story = {
  args: { overdue: [], upcoming: [] },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByText('Add Your First Chore'))
    await expect(args.onAdd).toHaveBeenCalledOnce()
  },
}

export const Loading: Story = { args: { isLoading: true } }

export const Dark: Story = { args: { isDark: true }, globals: { scheme: 'dark' } }
