export interface GetPlaceVisitsDto {
  visits: PlaceVisitItem[]
}

export interface PlaceVisitItem {
  id: number
  placeName: string
  country: string | null
  latitude: number
  longitude: number
  visitYear: number
  startDate: string | null // ISO date string, null when only the year is known
  endDate: string | null // ISO date string
  notes: string | null
  shutterStreamAlbumId: number | null
  shutterStreamAlbumUrl: string | null
}
