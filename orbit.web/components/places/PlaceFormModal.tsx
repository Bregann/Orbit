'use client'

import {
  Box,
  Button,
  Grid,
  Group,
  Image,
  Input,
  Modal,
  NumberInput,
  Paper,
  SegmentedControl,
  Select,
  Skeleton,
  Stack,
  Text,
  Textarea,
  TextInput,
  UnstyledButton,
  type ComboboxItem,
  type OptionsFilter
} from '@mantine/core'
import { IconCheck, IconMapPin, IconPhoto, IconSearch, IconX } from '@tabler/icons-react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import { doQueryGet } from '@/helpers/apiClient'
import { toApiDateString } from '@/helpers/dateHelper'
import { useMutationPost } from '@/helpers/mutations/useMutationPost'
import { useMutationPut } from '@/helpers/mutations/useMutationPut'
import notificationHelper from '@/helpers/notificationHelper'
import { parseAlbumLink, type Coordinates } from '@/helpers/placeHelper'
import { QueryKeys } from '@/helpers/QueryKeys'
import type { AddPlaceVisitRequest } from '@/interfaces/api/places/AddPlaceVisitRequest'
import type { PlaceVisitItem } from '@/interfaces/api/places/GetPlaceVisitsDto'
import type { GetShutterStreamAlbumsDto } from '@/interfaces/api/places/GetShutterStreamAlbumsDto'
import type { PlaceSearchResult, SearchPlacesDto } from '@/interfaces/api/places/SearchPlacesDto'
import type { UpdatePlaceVisitRequest } from '@/interfaces/api/places/UpdatePlaceVisitRequest'

// Leaflet can't be imported on the server
const PlacePickerMap = dynamic(() => import('./PlacePickerMap'), { ssr: false, loading: () => <Skeleton h="100%" /> })

/** What the form opens with. A whole visit is edited, anything less starts a new one */
export type PlaceFormInitial = { visit: PlaceVisitItem } | { visit?: undefined, position?: Coordinates, name?: string, country?: string | null }

interface PlaceFormModalProps {
  opened: boolean
  onClose: () => void
  /** Only read when the form is first rendered, so give the modal a new key for each new place */
  initial: PlaceFormInitial
  onSaved: (_position: Coordinates) => void
}

type DateMode = 'dates' | 'year'

export default function PlaceFormModal({ opened, onClose, initial, onSaved }: PlaceFormModalProps) {
  const queryClient = useQueryClient()
  const visit = initial.visit
  const start = visit !== undefined
    ? { position: { latitude: visit.latitude, longitude: visit.longitude }, name: visit.placeName, country: visit.country }
    : { position: initial.position ?? null, name: initial.name ?? '', country: initial.country ?? null }

  const [position, setPosition] = useState<Coordinates | null>(start.position)
  const [name, setName] = useState(start.name)
  const [country, setCountry] = useState(start.country ?? '')
  const [dateMode, setDateMode] = useState<DateMode>(visit !== undefined && visit.startDate === null ? 'year' : 'dates')
  const [startDate, setStartDate] = useState(toApiDateString(visit?.startDate ?? ''))
  const [endDate, setEndDate] = useState(toApiDateString(visit?.endDate ?? ''))
  const [year, setYear] = useState<number | string>(visit?.visitYear ?? new Date().getFullYear())
  const [albumId, setAlbumId] = useState<string | null>(visit?.shutterStreamAlbumId?.toString() ?? null)
  const [albumSearch, setAlbumSearch] = useState('')
  const [notes, setNotes] = useState(visit?.notes ?? '')

  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<PlaceSearchResult[] | null>(null)
  const [isSearching, setIsSearching] = useState(false)

  // The name the map filled in, which a later click may replace. One the user typed is left alone
  const filledInName = useRef('')
  const latestLookUp = useRef(0)

  const { data: albumsData } = useQuery({
    queryKey: [QueryKeys.ShutterStreamAlbums],
    queryFn: async () => await doQueryGet<GetShutterStreamAlbumsDto>('/api/places/GetShutterStreamAlbums'),
    enabled: opened
  })

  const albums = albumsData?.albums ?? []
  const selectedAlbum = albums.find(a => a.albumId.toString() === albumId)

  const onSaveSuccess = () => {
    queryClient.invalidateQueries({ queryKey: [QueryKeys.CalendarEvents] })
    notificationHelper.showSuccessNotification('Success', visit !== undefined ? 'Visit updated' : 'Place added', 3000, <IconCheck />)
    if (position !== null) {
      onSaved(position)
    }
    onClose()
  }

  const onSaveError = (error: Error) => {
    notificationHelper.showErrorNotification('Error', error.message || 'Failed to save place', 5000, <IconX />)
  }

  const { mutate: addVisit, isPending: isAdding } = useMutationPost<AddPlaceVisitRequest, number>({
    url: '/api/places/AddPlaceVisit',
    queryKey: [QueryKeys.PlaceVisits],
    invalidateQuery: true,
    onSuccess: onSaveSuccess,
    onError: onSaveError
  })

  const { mutate: updateVisit, isPending: isUpdating } = useMutationPut<UpdatePlaceVisitRequest, void>({
    url: '/api/places/UpdatePlaceVisit',
    queryKey: [QueryKeys.PlaceVisits],
    invalidateQuery: true,
    onSuccess: onSaveSuccess,
    onError: onSaveError
  })

  const fillInName = async ({ latitude, longitude }: Coordinates) => {
    const lookUp = ++latestLookUp.current

    try {
      const { results } = await queryClient.fetchQuery({
        queryKey: [QueryKeys.PlaceLookUp, latitude, longitude],
        queryFn: async () => await doQueryGet<SearchPlacesDto>(`/api/places/LookUpPlace?latitude=${latitude}&longitude=${longitude}`)
      })

      if (results.length === 0 || lookUp !== latestLookUp.current) {
        return
      }

      setName(current => {
        if (current.trim() !== '' && current !== filledInName.current) {
          return current
        }
        filledInName.current = results[0].name
        return results[0].name
      })
      setCountry(results[0].country ?? '')
    } catch {
      // Only a shortcut: the name can still be typed in
    }
  }

  // Opened from a click on the map, so there are coordinates but no name
  useEffect(() => {
    if (start.position !== null && start.name === '') {
      fillInName(start.position)
    }
  }, [])

  const handlePick = (picked: Coordinates) => {
    setPosition(picked)
    fillInName(picked)
  }

  const handleSearch = async () => {
    if (searchQuery.trim() === '') {
      return
    }

    setIsSearching(true)

    try {
      const { results } = await doQueryGet<SearchPlacesDto>(`/api/places/SearchPlaces?query=${encodeURIComponent(searchQuery.trim())}`)
      setSearchResults(results)
    } catch (error) {
      notificationHelper.showErrorNotification('Error', error instanceof Error ? error.message : 'Failed to search', 5000, <IconX />)
    } finally {
      setIsSearching(false)
    }
  }

  const handleSelectResult = (result: PlaceSearchResult) => {
    latestLookUp.current++ // A look up still on its way would overwrite this
    filledInName.current = result.name
    setPosition({ latitude: result.latitude, longitude: result.longitude })
    setName(result.name)
    setCountry(result.country ?? '')
    setSearchResults(null)
    setSearchQuery('')
  }

  // Private albums aren't in ShutterStream's public list, so they're added by pasting their link
  const linkedAlbumId = parseAlbumLink(albumSearch)?.toString() ?? null
  const albumOptions = albums.map(a => ({ value: a.albumId.toString(), label: a.title }))

  for (const id of new Set([albumId, linkedAlbumId])) {
    if (id !== null && !albumOptions.some(o => o.value === id)) {
      albumOptions.push({ value: id, label: albumsData?.isAvailable === true ? `Album ${id} (not public)` : `Album ${id}` })
    }
  }

  const filterAlbums: OptionsFilter = ({ options, search }) => (options as ComboboxItem[]).filter(option =>
    linkedAlbumId !== null
      ? option.value === linkedAlbumId
      : option.label.toLowerCase().includes(search.trim().toLowerCase())
  )

  const endsBeforeStart = endDate !== '' && startDate !== '' && endDate < startDate
  const isDateValid = dateMode === 'dates' ? startDate !== '' && !endsBeforeStart : typeof year === 'number'
  const isFormValid = position !== null && name.trim() !== '' && isDateValid

  const handleSubmit = () => {
    if (position === null || !isFormValid) {
      return
    }

    const hasDates = dateMode === 'dates'
    const request: AddPlaceVisitRequest = {
      placeName: name.trim(),
      country: country.trim() || null,
      latitude: position.latitude,
      longitude: position.longitude,
      visitYear: hasDates ? null : Number(year),
      startDate: hasDates ? `${startDate}T00:00:00Z` : null,
      endDate: hasDates ? `${endDate || startDate}T00:00:00Z` : null,
      notes: notes.trim() || null,
      shutterStreamAlbumId: albumId !== null ? Number(albumId) : null
    }

    if (visit !== undefined) {
      updateVisit({ ...request, id: visit.id })
    } else {
      addVisit(request)
    }
  }

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={visit !== undefined ? 'Edit Visit' : 'Add Place'}
      size="lg"
    >
      <Stack gap="md">
        <Stack gap="xs">
          <Group align="flex-end" gap="xs" wrap="nowrap">
            <TextInput
              label="Find a place"
              placeholder="e.g. Keswick"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.currentTarget.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleSearch()
                }
              }}
              leftSection={<IconSearch size="1rem" />}
              style={{ flex: 1 }}
            />
            <Button variant="light" onClick={handleSearch} loading={isSearching} disabled={searchQuery.trim() === ''}>
              Search
            </Button>
          </Group>

          {searchResults !== null && (
            <Paper withBorder radius="sm">
              {searchResults.length === 0 && (
                <Text size="sm" c="dimmed" p="xs">Nothing found. Try another spelling, or click the map</Text>
              )}
              {searchResults.map(result => (
                <UnstyledButton
                  key={`${result.latitude},${result.longitude},${result.fullName}`}
                  onClick={() => handleSelectResult(result)}
                  p="xs"
                  w="100%"
                >
                  <Group gap="xs" wrap="nowrap">
                    <IconMapPin size="1rem" style={{ flexShrink: 0 }} />
                    <Text size="sm">{result.fullName}</Text>
                  </Group>
                </UnstyledButton>
              ))}
            </Paper>
          )}

          <Box h={220}>
            <PlacePickerMap position={position} onPick={handlePick} />
          </Box>
          <Text size="xs" c="dimmed">
            {position === null ? 'Search above, or click the map to drop the pin' : 'Click the map to move the pin'}
          </Text>
        </Stack>

        <Grid>
          <Grid.Col span={{ base: 12, xs: 7 }}>
            <TextInput
              label="Name"
              placeholder="e.g. Keswick"
              value={name}
              onChange={(e) => setName(e.currentTarget.value)}
              required
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, xs: 5 }}>
            <TextInput
              label="Country"
              placeholder="e.g. United Kingdom"
              value={country}
              onChange={(e) => setCountry(e.currentTarget.value)}
            />
          </Grid.Col>
        </Grid>

        <Input.Wrapper label="When" description={dateMode === 'year' ? 'Visits without dates go on the map but not in the calendar' : undefined}>
          <SegmentedControl
            fullWidth
            mt={4}
            aria-label="When"
            value={dateMode}
            onChange={(value) => setDateMode(value as DateMode)}
            data={[
              { label: 'Dates', value: 'dates' },
              { label: 'I only know the year', value: 'year' }
            ]}
          />
        </Input.Wrapper>

        {dateMode === 'dates' ? (
          <Grid>
            <Grid.Col span={6}>
              <TextInput
                label="From"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.currentTarget.value)}
                required
              />
            </Grid.Col>
            <Grid.Col span={6}>
              <TextInput
                label="To"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.currentTarget.value)}
                min={startDate}
                error={endsBeforeStart ? 'This is before the visit starts' : undefined}
              />
            </Grid.Col>
          </Grid>
        ) : (
          <NumberInput
            label="Year"
            value={year}
            onChange={setYear}
            min={1900}
            max={new Date().getFullYear() + 1}
            allowDecimal={false}
            required
          />
        )}

        <Textarea
          label="Notes"
          placeholder="Why you went, what you did, what you'd go back for..."
          value={notes}
          onChange={(e) => setNotes(e.currentTarget.value)}
          autosize
          minRows={3}
          maxRows={10}
        />

        <Select
          label="ShutterStream album"
          description="Pick a public album, or paste the link to a private one"
          placeholder="No album"
          data={albumOptions}
          value={albumId}
          onChange={setAlbumId}
          searchValue={albumSearch}
          onSearchChange={setAlbumSearch}
          filter={filterAlbums}
          nothingFoundMessage={albumsData?.isAvailable === false ? "Couldn't reach ShutterStream. Paste an album link instead" : 'No public albums found'}
          leftSection={<IconPhoto size="1rem" />}
          searchable
          clearable
        />

        {selectedAlbum !== undefined && selectedAlbum.coverImageUrl !== null && (
          <Image src={selectedAlbum.coverImageUrl} alt={`Cover of ${selectedAlbum.title}`} h={140} radius="sm" />
        )}

        <Group justify="flex-end" mt="md">
          <Button variant="default" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} loading={isAdding || isUpdating} disabled={!isFormValid}>
            {visit !== undefined ? 'Save Changes' : 'Add Place'}
          </Button>
        </Group>
      </Stack>
    </Modal>
  )
}
