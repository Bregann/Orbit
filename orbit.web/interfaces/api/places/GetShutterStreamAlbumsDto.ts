export interface GetShutterStreamAlbumsDto {
  isAvailable: boolean // false when ShutterStream couldn't be reached
  albums: ShutterStreamAlbumItem[]
}

export interface ShutterStreamAlbumItem {
  albumId: number
  title: string
  photoCount: number
  albumDate: string | null
  coverImageUrl: string | null
}
