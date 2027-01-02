import { describe, expect, it } from 'vitest'
import type { PlaceVisitItem } from '@/interfaces/api/places/GetPlaceVisitsDto'
import { formatVisitDates, groupVisitsIntoPlaces, parseAlbumLink } from './placeHelper'

const visit = (id: number, placeName: string, latitude: number): PlaceVisitItem => ({
  id,
  placeName,
  country: null,
  latitude,
  longitude: -3.1347,
  visitYear: 2026,
  startDate: null,
  endDate: null,
  notes: null,
  shutterStreamAlbumId: null,
  shutterStreamAlbumUrl: null,
})

describe('groupVisitsIntoPlaces', () => {
  it('puts visits to the same spot on one pin, named after the newest', () => {
    const places = groupVisitsIntoPlaces([visit(3, 'Keswick', 54.6013), visit(2, 'Whitby', 54.4863), visit(1, 'The Lakes', 54.6013)])

    expect(places.map((place) => place.name)).toEqual(['Keswick', 'Whitby'])
    expect(places[0].visits.map((v) => v.id)).toEqual([3, 1])
  })
})

describe('formatVisitDates', () => {
  // Node and the browser put different kinds of space and dash in a range
  const format = (startDate: string | null, endDate: string | null) =>
    formatVisitDates({ visitYear: 2026, startDate, endDate }).replace(/\s*–\s*/g, '-').replace(/\s/g, ' ')

  it('shows a range once, a day trip as one day, and a year alone', () => {
    expect(format('2026-05-03T00:00:00Z', '2026-05-06T00:00:00Z')).toBe('3-6 May 2026')
    expect(format('2026-12-27T00:00:00Z', '2027-01-01T00:00:00Z')).toBe('27 Dec 2026-1 Jan 2027')
    expect(format('2026-08-22T00:00:00Z', '2026-08-22T00:00:00Z')).toBe('22 Aug 2026')
    expect(format(null, null)).toBe('2026')
  })
})

describe('parseAlbumLink', () => {
  it('reads the id from an album link only', () => {
    expect(parseAlbumLink('https://shutterstream.bregan.me/album/12')).toBe(12)
    expect(parseAlbumLink('Lake District 2026')).toBeNull()
  })
})
