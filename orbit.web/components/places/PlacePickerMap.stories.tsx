import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, fireEvent, fn } from 'storybook/test'
import PlacePickerMap from './PlacePickerMap'

const meta = {
  component: PlacePickerMap,
  args: { position: null, onPick: fn() },
  decorators: [(Story) => <div style={{ height: 220 }}><Story /></div>],
} satisfies Meta<typeof PlacePickerMap>

export default meta
type Story = StoryObj<typeof meta>

export const NothingPicked: Story = {
  play: async ({ args, canvasElement }) => {
    const map = canvasElement.querySelector('.leaflet-container')!
    const { left, top } = map.getBoundingClientRect()
    fireEvent.click(map, { clientX: left + 150, clientY: top + 100 })
    await expect(args.onPick).toHaveBeenCalledWith({ latitude: expect.any(Number), longitude: expect.any(Number) })
  },
}

export const Picked: Story = { args: { position: { latitude: 54.6013, longitude: -3.1347 } } }
