import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fn, screen, waitFor, within } from 'storybook/test'
import { apiCalls } from '../../.storybook/mocks/apiClient'
import { albumsResponse, barcelona, keswick2023, keswick2026, reykjavik } from '../../.storybook/places'
import { apiError } from '../../.storybook/storyApi'
import { groupVisitsIntoPlaces } from '@/helpers/placeHelper'
import ViewPlaceModal from './ViewPlaceModal'

const [keswick] = groupVisitsIntoPlaces([keswick2026, keswick2023])

const meta = {
  component: ViewPlaceModal,
  args: { place: keswick, albums: albumsResponse.albums, onClose: fn(), onEditVisit: fn(), onAddVisit: fn() },
} satisfies Meta<typeof ViewPlaceModal>

export default meta
type Story = StoryObj<typeof meta>

export const SeveralVisits: Story = {
  play: async ({ args, userEvent }) => {
    const modal = within(await screen.findByRole('dialog', { name: 'Keswick' }))
    await expect(modal.getByText('Been 2 times')).toBeInTheDocument()
    await expect(modal.getByRole('link', { name: /Lake District/ })).toHaveAttribute('href', 'https://shutterstream.bregan.me/album/12')

    await userEvent.click(modal.getAllByRole('button', { name: 'Edit visit' })[1])
    await expect(args.onEditVisit).toHaveBeenCalledWith(keswick2023)

    await userEvent.click(modal.getByRole('button', { name: 'Add Another Visit' }))
    await expect(args.onAddVisit).toHaveBeenCalledWith(keswick)

    // One of the two visits goes, so the place comes back afterwards
    await userEvent.click(modal.getAllByRole('button', { name: 'Delete visit' })[0])
    await userEvent.click(await screen.findByRole('button', { name: 'Delete' }))
    await waitFor(() => expect(apiCalls).toHaveBeenCalledWith('DELETE', '/api/places/DeletePlaceVisit?visitId=5', 5))
    await expect(await screen.findByText('Visit deleted')).toBeVisible()
    await expect(args.onClose).not.toHaveBeenCalled()
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Delete Visit?' })).toBeNull())
    await expect(await screen.findByRole('dialog', { name: 'Keswick' })).toBeInTheDocument()
  },
}

/** A private album has a link but no title or cover */
export const PrivateAlbum: Story = {
  args: { place: groupVisitsIntoPlaces([reykjavik])[0] },
  play: async () => {
    await expect(await screen.findByRole('link', { name: /Photo album/ })).toHaveAttribute('href', 'https://shutterstream.bregan.me/album/99')
  },
}

export const YearOnly: Story = { args: { place: groupVisitsIntoPlaces([barcelona])[0] } }

export const DeleteFails: Story = {
  parameters: { api: { 'DELETE /api/places/DeletePlaceVisit': apiError(500, 'The server is having a moment') } },
  play: async ({ userEvent }) => {
    await userEvent.click((await screen.findAllByRole('button', { name: 'Delete visit' }))[0])
    await userEvent.click(await screen.findByRole('button', { name: 'Delete' }))
    await expect(await screen.findByText('The server is having a moment')).toBeVisible()
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Keswick' })).toBeNull())
  },
}
