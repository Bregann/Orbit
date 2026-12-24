import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, screen } from 'storybook/test'
import DeleteConfirmationModal from './DeleteConfirmationModal'

const meta = {
  component: DeleteConfirmationModal,
  args: {
    opened: true,
    title: 'Delete chore',
    message: 'Are you sure you want to delete "Clean the bathroom"? This can\'t be undone.',
    onClose: fn(),
    onConfirm: fn(),
  },
} satisfies Meta<typeof DeleteConfirmationModal>

export default meta
type Story = StoryObj<typeof meta>

// The modal renders in a portal outside the story's canvas, so these look in the whole page
export const Open: Story = {
  play: async ({ args, userEvent }) => {
    const dialog = await screen.findByRole('dialog', { name: 'Delete chore' })
    await expect(dialog).toBeVisible()

    await userEvent.click(screen.getByRole('button', { name: 'Delete' }))
    await expect(args.onConfirm).toHaveBeenCalledOnce()

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    await expect(args.onClose).toHaveBeenCalledOnce()
  },
}

/** While deleting, neither button can be pressed again */
export const Deleting: Story = {
  args: { isDeleting: true },
  play: async () => {
    await screen.findByRole('dialog')
    await expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled()
  },
}

export const Dark: Story = { globals: { scheme: 'dark' } }
