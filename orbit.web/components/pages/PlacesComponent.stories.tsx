import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, screen } from 'storybook/test'
import { albumsResponse, visits } from '../../.storybook/places'
import { apiError, apiLoading } from '../../.storybook/storyApi'
import PlacesComponent from './PlacesComponent'

const meta = {
  component: PlacesComponent,
  parameters: {
    layout: 'fullscreen',
    api: {
      'GET /api/places/GetPlaceVisits': { visits },
      'GET /api/places/GetShutterStreamAlbums': albumsResponse,
    },
  },
} satisfies Meta<typeof PlacesComponent>

export default meta
type Story = StoryObj<typeof meta>

export const WithPlaces: Story = {
  play: async ({ canvas, userEvent }) => {
    await expect(await canvas.findByRole('heading', { name: 'Places' })).toBeVisible()
    await expect(await canvas.findByRole('button', { name: 'Barcelona' })).toBeInTheDocument()

    // Filtering to a year leaves only its pins, but a pin still lists every visit
    await userEvent.click(canvas.getByRole('button', { name: '2023 (1)' }))
    await expect(canvas.queryByRole('button', { name: 'Barcelona' })).toBeNull()
    await userEvent.click(canvas.getByRole('button', { name: /^Keswick United Kingdom/ }))
    await expect(await screen.findByText('Been 2 times')).toBeInTheDocument()
  },
}

/** The calendar's "View on Map" button opens the page with the visit's place showing */
export const FromCalendar: Story = {
  parameters: { nextjs: { navigation: { pathname: '/places', query: { visit: '4' } } } },
  play: async () => {
    await expect(await screen.findByRole('dialog', { name: 'Reykjavík' })).toBeInTheDocument()
  },
}

export const NoPlaces: Story = {
  parameters: { api: { 'GET /api/places/GetPlaceVisits': { visits: [] } } },
}

export const Loading: Story = {
  parameters: { api: { 'GET /api/places/GetPlaceVisits': apiLoading } },
}

export const LoadFails: Story = {
  parameters: { api: { 'GET /api/places/GetPlaceVisits': apiError(500, 'The server is having a moment') } },
  play: async ({ canvas }) => {
    await expect(await canvas.findByText("Couldn't load your places. Refresh the page to try again.")).toBeVisible()
  },
}

export const Dark: Story = { globals: { scheme: 'dark' } }
