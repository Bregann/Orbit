import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, screen, waitFor } from 'storybook/test'
import { daysFromNow } from '../../.storybook/dates'
import { apiCalls } from '../../.storybook/mocks/apiClient'
import { apiError, apiLoading } from '../../.storybook/storyApi'
import { ChoreFrequencyType } from '@/interfaces/api/chores/ChoreFrequencyType'
import type { ChoreItem } from '@/interfaces/api/chores/ChoreItem'
import ChoresComponent from './ChoresComponent'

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

const chores = [
  chore(1, 'Hoover downstairs', ChoreFrequencyType.Weekly, -1),
  chore(2, 'Clean the bathroom', ChoreFrequencyType.Weekly, 2),
  chore(3, 'Change the bed', ChoreFrequencyType.Biweekly, 5),
  chore(4, 'Defrost the freezer', ChoreFrequencyType.SixMonthly, 40),
]

const meta = {
  component: ChoresComponent,
  parameters: {
    layout: 'fullscreen',
    api: { 'GET /api/chores/GetChores': { chores } },
  },
} satisfies Meta<typeof ChoresComponent>

export default meta
type Story = StoryObj<typeof meta>

export const WithChores: Story = {
  play: async ({ canvas, userEvent }) => {
    await expect(await canvas.findByRole('heading', { name: 'Chores' })).toBeVisible()

    // The overdue chore is done: the page tells the API, and says so
    const complete = await canvas.findAllByRole('button', { name: 'Complete chore' })
    await userEvent.click(complete[0])
    await waitFor(() => expect(apiCalls).toHaveBeenCalledWith('PATCH', '/api/chores/CompleteChore?choreId=1', 1))
    await expect(await screen.findByText('Chore completed! Next due date has been set.')).toBeVisible()
  },
}

export const NoChores: Story = {
  parameters: { api: { 'GET /api/chores/GetChores': { chores: [] } } },
}

export const Loading: Story = {
  parameters: { api: { 'GET /api/chores/GetChores': apiLoading } },
}

/** Completing fails: the page says why */
export const CompleteFails: Story = {
  parameters: {
    api: {
      'GET /api/chores/GetChores': { chores },
      'PATCH /api/chores/CompleteChore': apiError(500, 'The server is having a moment'),
    },
  },
  play: async ({ canvas, userEvent }) => {
    const complete = await canvas.findAllByRole('button', { name: 'Complete chore' })
    await userEvent.click(complete[0])
    await expect(await screen.findByText('The server is having a moment')).toBeVisible()
  },
}

export const Dark: Story = { globals: { scheme: 'dark' } }
