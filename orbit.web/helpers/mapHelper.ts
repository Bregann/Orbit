import { divIcon, type LatLngBoundsExpression } from 'leaflet'
import classes from '@/css/placesMap.module.css'

// Leaflet needs a browser as soon as it's imported, so only the map components, which are never rendered on the server,
// can import this file

// OpenStreetMap's own tiles are free for light use as long as the credit stays on the map
export const tileLayerOptions = {
  url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
  maxZoom: 19
}

export const worldCentre: [number, number] = [30, 0]

// Stops the map being dragged off into the grey above and below the world
export const worldBounds: LatLngBoundsExpression = [[-85, -900], [85, 900]]

/** A pin in a Mantine colour. Drawn here because Leaflet's own pin images don't survive bundling, and only come in blue */
export const createPinIcon = (colour: string, visitCount = 1) => divIcon({
  className: classes.pin,
  html: `
    <svg viewBox="0 0 28 38" width="28" height="38" aria-hidden="true">
      <path d="M14 1C6.8 1 1 6.8 1 14c0 9.2 13 23 13 23s13-13.8 13-23C27 6.8 21.2 1 14 1z" fill="var(--mantine-color-${colour}-7)" stroke="white" stroke-width="2"/>
      ${visitCount > 1
    ? `<text x="14" y="19" text-anchor="middle" font-size="13" font-weight="700" fill="white">${visitCount}</text>`
    : '<circle cx="14" cy="14" r="5" fill="white"/>'}
    </svg>`,
  iconSize: [28, 38],
  iconAnchor: [14, 37],
  tooltipAnchor: [0, -34]
})
