'use client'

import 'leaflet/dist/leaflet.css'
import { Button } from '@mantine/core'
import { useReducedMotion } from '@mantine/hooks'
import { IconPlus } from '@tabler/icons-react'
import { latLngBounds } from 'leaflet'
import { useEffect, useState } from 'react'
import { AttributionControl, MapContainer, Marker, Popup, TileLayer, Tooltip, useMap, useMapEvents } from 'react-leaflet'
import classes from '@/css/placesMap.module.css'
import { createPinIcon, tileLayerOptions, worldBounds, worldCentre } from '@/helpers/mapHelper'
import { formatVisitDates, getYearColour, type Coordinates, type Place } from '@/helpers/placeHelper'

interface PlacesMapProps {
  places: Place[]
  /** The map zooms to fit all the pins when it opens, and again whenever this changes */
  fitKey: string
  /** Flies to these coordinates each time it's given a new object */
  focus: Coordinates | null
  onSelectPlace: (_place: Place) => void
  onAddPlace: (_position: Coordinates) => void
}

// Lives inside the map, as that's the only place Leaflet's map can be reached from
function MapMovement({ places, fitKey, focus }: Pick<PlacesMapProps, 'places' | 'fitKey' | 'focus'>) {
  const map = useMap()
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    if (places.length > 0) {
      map.fitBounds(latLngBounds(places.map(p => [p.latitude, p.longitude])), { padding: [50, 50], maxZoom: 9, animate: !reduceMotion })
    }
    // Only when the filter changes: adding or removing a place shouldn't move the map
  }, [map, fitKey])

  useEffect(() => {
    if (focus !== null) {
      map.flyTo([focus.latitude, focus.longitude], Math.max(map.getZoom(), 9), { animate: !reduceMotion, duration: 1 })
    }
  }, [map, focus, reduceMotion])

  return null
}

function AddPlacePopup({ onAddPlace }: Pick<PlacesMapProps, 'onAddPlace'>) {
  const [position, setPosition] = useState<Coordinates | null>(null)

  useMapEvents({
    click: (e) => {
      // Scrolling sideways past the edge of the world keeps counting beyond 180 degrees
      const { lat, lng } = e.latlng.wrap()
      setPosition({ latitude: lat, longitude: lng })
    }
  })

  if (position === null) {
    return null
  }

  return (
    <Popup
      key={`${position.latitude},${position.longitude}`}
      position={[position.latitude, position.longitude]}
      minWidth={120}
    >
      <Button
        size="xs"
        leftSection={<IconPlus size="1rem" />}
        onClick={(e) => {
          // Otherwise the map sees this click too, and opens the popup again
          e.stopPropagation()
          setPosition(null)
          onAddPlace(position)
        }}
      >
        Add Place Here
      </Button>
    </Popup>
  )
}

export default function PlacesMap({ places, fitKey, focus, onSelectPlace, onAddPlace }: PlacesMapProps) {
  return (
    <MapContainer
      className={classes.map}
      center={worldCentre}
      zoom={2}
      minZoom={2}
      maxBounds={worldBounds}
      worldCopyJump
      attributionControl={false}
    >
      <AttributionControl prefix={false} />
      <TileLayer {...tileLayerOptions} />
      <MapMovement places={places} fitKey={fitKey} focus={focus} />
      <AddPlacePopup onAddPlace={onAddPlace} />

      {places.map(place => (
        <Marker
          key={place.key}
          position={[place.latitude, place.longitude]}
          icon={createPinIcon(getYearColour(place.visits[0].visitYear), place.visits.length)}
          title={place.name}
          eventHandlers={{
            click: () => onSelectPlace(place),
            // Pins can be tabbed to, but Leaflet leaves it to us to make Enter press them
            keypress: (e) => {
              if (e.originalEvent.key === 'Enter') {
                onSelectPlace(place)
              }
            }
          }}
        >
          <Tooltip direction="top">
            <strong>{place.name}</strong>
            <br />
            {place.visits.length > 1 ? `${place.visits.length} visits, last ` : ''}{formatVisitDates(place.visits[0])}
          </Tooltip>
        </Marker>
      ))}
    </MapContainer>
  )
}
