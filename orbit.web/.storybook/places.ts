import type { PlaceVisitItem } from '@/interfaces/api/places/GetPlaceVisitsDto'
import type { GetShutterStreamAlbumsDto } from '@/interfaces/api/places/GetShutterStreamAlbumsDto'

// An album cover that needs no network
const cover = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 3"><rect width="4" height="3" fill="#8fb7d1"/><path d="M0 2 1 1l1 1 1-1.3L4 2v1H0z" fill="#4a6b57"/></svg>')}`

export const keswick2026: PlaceVisitItem = {
  id: 5,
  placeName: 'Keswick',
  country: 'United Kingdom',
  latitude: 54.6013,
  longitude: -3.1347,
  visitYear: 2026,
  startDate: '2026-05-03T00:00:00Z',
  endDate: '2026-05-06T00:00:00Z',
  notes: 'Went for the walking. Catbells in the rain, then the sun came out for the boat back.',
  shutterStreamAlbumId: 12,
  shutterStreamAlbumUrl: 'https://shutterstream.bregan.me/album/12',
}

export const keswick2023: PlaceVisitItem = {
  ...keswick2026,
  id: 2,
  visitYear: 2023,
  startDate: '2023-09-14T00:00:00Z',
  endDate: '2023-09-16T00:00:00Z',
  notes: 'First time in the Lakes.',
  shutterStreamAlbumId: null,
  shutterStreamAlbumUrl: null,
}

/** Only the year is known, and there are no notes or photos */
export const barcelona: PlaceVisitItem = {
  id: 1,
  placeName: 'Barcelona',
  country: 'Spain',
  latitude: 41.3829,
  longitude: 2.1774,
  visitYear: 2017,
  startDate: null,
  endDate: null,
  notes: null,
  shutterStreamAlbumId: null,
  shutterStreamAlbumUrl: null,
}

/** Its album is private, so it isn't in the album list */
export const reykjavik: PlaceVisitItem = {
  id: 4,
  placeName: 'Reykjavík',
  country: 'Iceland',
  latitude: 64.146,
  longitude: -21.9422,
  visitYear: 2025,
  startDate: '2025-02-10T00:00:00Z',
  endDate: '2025-02-14T00:00:00Z',
  notes: 'Chasing the northern lights. Saw them on the last night.',
  shutterStreamAlbumId: 99,
  shutterStreamAlbumUrl: 'https://shutterstream.bregan.me/album/99',
}

export const visits = [keswick2026, reykjavik, keswick2023, barcelona]

export const albumsResponse: GetShutterStreamAlbumsDto = {
  isAvailable: true,
  albums: [
    { albumId: 12, title: 'Lake District', photoCount: 34, albumDate: '2026-05-03T09:30:00Z', coverImageUrl: cover },
    { albumId: 14, title: 'Whitby', photoCount: 1, albumDate: '2026-08-22T09:30:00Z', coverImageUrl: null },
  ],
}
