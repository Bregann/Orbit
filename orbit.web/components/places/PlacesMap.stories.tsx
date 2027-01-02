import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fireEvent, fn, waitFor } from 'storybook/test'
import { visits } from '../../.storybook/places'
import { groupVisitsIntoPlaces } from '@/helpers/placeHelper'
import PlacesMap from './PlacesMap'

const places = groupVisitsIntoPlaces(visits)

const meta = {
  component: PlacesMap,
  args: { places, fitKey: 'All', focus: null, onSelectPlace: fn(), onAddPlace: fn() },
  decorators: [(Story) => <div style={{ height: 450 }}><Story /></div>],
} satisfies Meta<typeof PlacesMap>

export default meta
type Story = StoryObj<typeof meta>

export const WithPins: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await expect(canvas.getAllByRole('button', { name: /Keswick|Reykjavík|Barcelona/ })).toHaveLength(3)

    canvas.getByRole('button', { name: 'Keswick' }).focus()
    await userEvent.keyboard('{Enter}')
    await expect(args.onSelectPlace).toHaveBeenCalledWith(places[0])
  },
}

/** Clicking an empty spot offers to add a place there */
export const AddingAPlace: Story = {
  args: { places: [] },
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const map = canvasElement.querySelector('.leaflet-container')!
    const { left, top } = map.getBoundingClientRect()
    fireEvent.click(map, { clientX: left + 200, clientY: top + 250 })

    await userEvent.click(await canvas.findByRole('button', { name: 'Add Place Here' }))
    await expect(args.onAddPlace).toHaveBeenCalledWith({ latitude: expect.any(Number), longitude: expect.any(Number) })
    await waitFor(() => expect(canvas.queryByRole('button', { name: 'Add Place Here' })).toBeNull())
  },
}

export const Dark: Story = { globals: { scheme: 'dark' } }
