import type { PlaceVisitItem } from '@/interfaces/api/places/GetPlaceVisitsDto'

export interface Coordinates {
  latitude: number
  longitude: number
}

/** A pin on the map: every visit to one spot, newest first */
export interface Place extends Coordinates {
  key: string
  name: string
  country: string | null
  visits: PlaceVisitItem[]
}

// Ordered so that similar colours, such as red and pink, are five years apart
const yearColours = ['blue', 'orange', 'teal', 'pink', 'lime', 'indigo', 'grape', 'green', 'red', 'cyan']

/** The Mantine colour a year has on its pins, filter and list entries */
export const getYearColour = (year: number): string => yearColours[year % yearColours.length]

// Five decimal places is about a metre, so only visits saved at the same pin share it
const getPlaceKey = ({ latitude, longitude }: Coordinates): string => `${latitude.toFixed(5)},${longitude.toFixed(5)}`

/**
 * Groups visits into pins. The API sends the newest visit first, and that one names the place
 */
export const groupVisitsIntoPlaces = (visits: PlaceVisitItem[]): Place[] => {
  const places = new Map<string, Place>()

  for (const visit of visits) {
    const key = getPlaceKey(visit)
    const place = places.get(key)

    if (place !== undefined) {
      place.visits.push(visit)
    } else {
      places.set(key, {
        key,
        name: visit.placeName,
        country: visit.country,
        latitude: visit.latitude,
        longitude: visit.longitude,
        visits: [visit]
      })
    }
  }

  return [...places.values()]
}

const visitDateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

/**
 * When a visit was, e.g. "3–6 May 2026", or just "2017" when that's all that is known.
 * Formatted in UTC, as the API's dates are whole days at UTC midnight
 */
export const formatVisitDates = (visit: Pick<PlaceVisitItem, 'visitYear' | 'startDate' | 'endDate'>): string => {
  if (visit.startDate === null) {
    return visit.visitYear.toString()
  }

  return visitDateFormat.formatRange(new Date(visit.startDate), new Date(visit.endDate ?? visit.startDate))
}

/**
 * The album id in a ShutterStream link such as https://shutterstream.bregan.me/album/12, or null if it isn't one
 */
export const parseAlbumLink = (text: string): number | null => {
  const match = /\/album\/(\d+)/.exec(text)
  return match !== null ? Number(match[1]) : null
}
