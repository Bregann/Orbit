export interface AddPlaceVisitRequest {
  placeName: string
  country: string | null
  latitude: number
  longitude: number
  visitYear: number | null // Only used when there is no startDate
  startDate: string | null
  endDate: string | null
  notes: string | null
  shutterStreamAlbumId: number | null
}
