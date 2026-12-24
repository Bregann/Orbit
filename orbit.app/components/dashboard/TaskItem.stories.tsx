import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { expect } from 'storybook/test'
import { TaskPriorityType } from '@/interfaces/api/tasks/TaskPriorityType'
import { TaskItem } from './TaskItem'

const meta = {
  component: TaskItem,
  args: { title: 'Renew the car insurance', date: 'Tomorrow', priority: TaskPriorityType.High },
} satisfies Meta<typeof TaskItem>

export default meta
type Story = StoryObj<typeof meta>

export const High: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Renew the car insurance')).toBeVisible()
    await expect(canvas.getByText('Tomorrow')).toBeVisible()
  },
}

export const Critical: Story = { args: { priority: TaskPriorityType.Critical, date: 'Today' } }

export const Low: Story = { args: { priority: TaskPriorityType.Low, date: 'Next week' } }

/** Dark: the toolbar's scheme reaches useColorScheme, so the text turns light */
export const Dark: Story = {
  globals: { scheme: 'dark' },
  play: async ({ canvas }) => {
    await expect(getComputedStyle(canvas.getByText('Renew the car insurance')).color).toBe('rgb(236, 237, 238)')
  },
}
