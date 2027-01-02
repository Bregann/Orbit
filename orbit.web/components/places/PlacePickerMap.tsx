'use client'

import 'leaflet/dist/leaflet.css'
import { useEffect, useRef } from 'react'
import { AttributionControl, MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet'
import classes from '@/css/placesMap.module.css'
import { createPinIcon, tileLayerOptions, worldBounds, worldCentre } from '@/helpers/mapHelper'
import type { Coordinates } from '@/helpers/placeHelper'

interface PlacePickerMapProps {
  position: Coordinates | null
  onPick: (_position: Coordinates) => void
}

const pickerZoom = 10

function PickerEvents({ position, onPick }: PlacePickerMapProps) {
  const pickedHere = useRef(false)

  const map = useMapEvents({
    click: (e) => {
      const { lat, lng } = e.latlng.wrap()
      pickedHere.current = true
      onPick({ latitude: lat, longitude: lng })
    }
  })

  // A search result moves the map to it, but a click is already where the user is looking
  useEffect(() => {
    if (position !== null && !pickedHere.current) {
      map.setView([position.latitude, position.longitude], Math.max(map.getZoom(), pickerZoom), { animate: false })
    }
    pickedHere.current = false
  }, [map, position])

  return null
}

export default function PlacePickerMap({ position, onPick }: PlacePickerMapProps) {
  return (
    <MapContainer
      className={classes.map}
      center={worldCentre}
      zoom={1}
      minZoom={1}
      maxBounds={worldBounds}
      worldCopyJump
      attributionControl={false}
    >
      <AttributionControl prefix={false} />
      <TileLayer {...tileLayerOptions} />
      <PickerEvents position={position} onPick={onPick} />
      {position !== null && (
        <Marker
          position={[position.latitude, position.longitude]}
          icon={createPinIcon('blue')}
          interactive={false}
          keyboard={false}
        />
      )}
    </MapContainer>
  )
}
