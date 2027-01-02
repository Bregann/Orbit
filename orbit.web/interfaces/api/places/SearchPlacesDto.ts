export interface SearchPlacesDto {
  results: PlaceSearchResult[]
}

export interface PlaceSearchResult {
  name: string
  country: string | null
  fullName: string
  latitude: number
  longitude: number
}
