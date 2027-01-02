import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fireEvent, fn, screen, waitFor } from 'storybook/test'
import { apiCalls } from '../../.storybook/mocks/apiClient'
import { albumsResponse, barcelona, reykjavik } from '../../.storybook/places'
import { apiError } from '../../.storybook/storyApi'
import PlaceFormModal from './PlaceFormModal'

const venice = { name: 'Venice', country: 'Italy', fullName: 'Venice, Veneto, Italy', latitude: 45.4408, longitude: 12.3155 }

const meta = {
  component: PlaceFormModal,
  args: { opened: true, onClose: fn(), onSaved: fn(), initial: {} },
  parameters: {
    api: {
      'GET /api/places/GetShutterStreamAlbums': albumsResponse,
      'GET /api/places/SearchPlaces': { results: [venice] },
      'GET /api/places/LookUpPlace': { results: [venice] },
    },
  },
} satisfies Meta<typeof PlaceFormModal>

export default meta
type Story = StoryObj<typeof meta>

/** Search for a place, give it dates, notes and an album, and save it */
export const NewPlace: Story = {
  play: async ({ args, userEvent }) => {
    await userEvent.type(await screen.findByRole('textbox', { name: 'Find a place' }), 'venice{Enter}')
    await userEvent.click(await screen.findByRole('button', { name: 'Venice, Veneto, Italy' }))
    await expect(screen.getByRole('textbox', { name: 'Name' })).toHaveValue('Venice')

    const save = screen.getByRole('button', { name: 'Add Place' })
    await expect(save).toBeDisabled()

    fireEvent.change(screen.getByLabelText(/^From/), { target: { value: '2024-07-10' } })
    fireEvent.change(screen.getByLabelText('To'), { target: { value: '2024-07-08' } })
    await expect(screen.getByText('This is before the visit starts')).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('To'), { target: { value: '2024-07-12' } })

    await userEvent.type(screen.getByRole('textbox', { name: 'Notes' }), 'Gondolas')
    await userEvent.click(screen.getByRole('combobox', { name: 'ShutterStream album' }))
    await userEvent.click(await screen.findByRole('option', { name: 'Lake District' }))
    await userEvent.click(save)

    await waitFor(() => expect(apiCalls).toHaveBeenCalledWith('POST', '/api/places/AddPlaceVisit', {
      placeName: 'Venice',
      country: 'Italy',
      latitude: 45.4408,
      longitude: 12.3155,
      visitYear: null,
      startDate: '2024-07-10T00:00:00Z',
      endDate: '2024-07-12T00:00:00Z',
      notes: 'Gondolas',
      shutterStreamAlbumId: 12,
    }))
    await waitFor(() => expect(args.onSaved).toHaveBeenCalledWith({ latitude: 45.4408, longitude: 12.3155 }))
  },
}

/** Opened by clicking the map: the name is looked up from where the pin is */
export const FromMapClick: Story = {
  args: { initial: { position: { latitude: 45.44, longitude: 12.31 } } },
  play: async () => {
    await waitFor(() => expect(screen.getByRole('textbox', { name: 'Name' })).toHaveValue('Venice'))
  },
}

/** A private album isn't in the list, so its link is pasted in */
export const PastedAlbumLink: Story = {
  args: { initial: { visit: barcelona } },
  play: async ({ userEvent }) => {
    await expect(await screen.findByRole('textbox', { name: 'Year' })).toHaveValue('2017')

    const album = screen.getByRole('combobox', { name: 'ShutterStream album' })
    await userEvent.click(album)
    await userEvent.paste('https://shutterstream.bregan.me/album/77')
    await userEvent.click(await screen.findByRole('option', { name: 'Album 77 (not public)' }))
    await userEvent.click(screen.getByRole('button', { name: 'Save Changes' }))

    await waitFor(() => expect(apiCalls).toHaveBeenCalledWith('PUT', '/api/places/UpdatePlaceVisit', expect.objectContaining({
      id: 1, visitYear: 2017, startDate: null, endDate: null, shutterStreamAlbumId: 77,
    })))
  },
}

/** ShutterStream is down: the album already on the visit is kept */
export const AlbumsUnavailable: Story = {
  args: { initial: { visit: reykjavik } },
  parameters: { api: { 'GET /api/places/GetShutterStreamAlbums': { isAvailable: false, albums: [] } } },
  play: async () => {
    await waitFor(() => expect(screen.getByRole('combobox', { name: 'ShutterStream album' })).toHaveValue('Album 99'))
  },
}

export const SearchFails: Story = {
  parameters: { api: { 'GET /api/places/SearchPlaces': apiError(400, "The place search isn't responding") } },
  play: async ({ userEvent }) => {
    await userEvent.type(await screen.findByRole('textbox', { name: 'Find a place' }), 'venice{Enter}')
    await expect(await screen.findByText("The place search isn't responding")).toBeVisible()
  },
}

export const Dark: Story = { globals: { scheme: 'dark' } }
