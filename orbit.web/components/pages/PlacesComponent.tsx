'use client'

import { Button, Card, Center, ColorSwatch, Container, Grid, Group, Loader, Skeleton, Stack, Text, Title } from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { IconPlus } from '@tabler/icons-react'
import { useQuery } from '@tanstack/react-query'
import dynamic from 'next/dynamic'
import { useSearchParams } from 'next/navigation'
import { useMemo, useState } from 'react'
import PlaceFormModal, { type PlaceFormInitial } from '@/components/places/PlaceFormModal'
import PlacesListCard from '@/components/places/PlacesListCard'
import PlacesStatsCards from '@/components/places/PlacesStatsCards'
import ViewPlaceModal from '@/components/places/ViewPlaceModal'
import { doQueryGet } from '@/helpers/apiClient'
import { getYearColour, groupVisitsIntoPlaces, type Coordinates } from '@/helpers/placeHelper'
import { QueryKeys } from '@/helpers/QueryKeys'
import type { GetPlaceVisitsDto } from '@/interfaces/api/places/GetPlaceVisitsDto'
import type { GetShutterStreamAlbumsDto } from '@/interfaces/api/places/GetShutterStreamAlbumsDto'

// Leaflet can't be imported on the server
const PlacesMap = dynamic(() => import('@/components/places/PlacesMap'), { ssr: false, loading: () => <Skeleton h="100%" /> })

export default function PlacesComponent() {
  // The calendar links here with ?visit=, which opens that visit's place
  const linkedVisitId = Number(useSearchParams().get('visit'))

  const [selectedYear, setSelectedYear] = useState<number | 'All'>('All')
  const [selectedVisitId, setSelectedVisitId] = useState<number | null>(linkedVisitId || null)
  const [focus, setFocus] = useState<Coordinates | null>(null)
  const [formOpened, { open: openForm, close: closeForm }] = useDisclosure(false)
  const [form, setForm] = useState<{ key: number, initial: PlaceFormInitial }>({ key: 0, initial: {} })

  const { data: visitsData, isLoading, isError } = useQuery({
    queryKey: [QueryKeys.PlaceVisits],
    queryFn: async () => await doQueryGet<GetPlaceVisitsDto>('/api/places/GetPlaceVisits')
  })

  const visits = useMemo(() => visitsData?.visits ?? [], [visitsData])
  const places = useMemo(() => groupVisitsIntoPlaces(visits), [visits])

  const { data: albumsData } = useQuery({
    queryKey: [QueryKeys.ShutterStreamAlbums],
    queryFn: async () => await doQueryGet<GetShutterStreamAlbumsDto>('/api/places/GetShutterStreamAlbums'),
    enabled: visits.some(v => v.shutterStreamAlbumId !== null)
  })

  const years = [...new Set(visits.map(v => v.visitYear))].sort((a, b) => b - a)
  // Deleting a year's last visit takes its filter button away too
  const activeYear = selectedYear !== 'All' && years.includes(selectedYear) ? selectedYear : 'All'
  const visibleVisits = useMemo(
    () => activeYear === 'All' ? visits : visits.filter(v => v.visitYear === activeYear),
    [visits, activeYear]
  )
  const visiblePlaces = useMemo(() => groupVisitsIntoPlaces(visibleVisits), [visibleVisits])

  // Looked up in every year, so a pin shows all the times you've been whatever the filter
  const selectedPlace = places.find(p => p.visits.some(v => v.id === selectedVisitId)) ?? null

  const showForm = (initial: PlaceFormInitial) => {
    setSelectedVisitId(null)
    setForm(current => ({ key: current.key + 1, initial }))
    openForm()
  }

  if (isLoading) {
    return (
      <Center h={400}>
        <Loader size="lg" />
      </Center>
    )
  }

  return (
    <Container size="xl" px={{ base: 'xs', sm: 'md' }}>
      <Stack gap="xl">
        {/* Page Header */}
        <Group justify="space-between" align="flex-start">
          <div>
            <Title order={1} mb="xs">
              Places
            </Title>
            <Text c="dimmed" size="sm">
              Everywhere you&apos;ve been, year by year
            </Text>
          </div>
          <Button
            leftSection={<IconPlus size="1rem" />}
            onClick={() => showForm({})}
          >
            Add Place
          </Button>
        </Group>

        {isError && (
          <Text c="red" size="sm">Couldn&apos;t load your places. Refresh the page to try again.</Text>
        )}

        {/* Stats Cards */}
        <PlacesStatsCards visits={visits} />

        {/* Year Filter */}
        {years.length > 0 && (
          <Card withBorder p="md" radius="md" shadow="sm">
            <Group gap="sm" wrap="wrap">
              <Button
                variant={activeYear === 'All' ? 'filled' : 'light'}
                size="xs"
                onClick={() => setSelectedYear('All')}
                aria-pressed={activeYear === 'All'}
              >
                All Years
              </Button>
              {years.map(year => (
                <Button
                  key={year}
                  variant={activeYear === year ? 'filled' : 'light'}
                  size="xs"
                  leftSection={<ColorSwatch size={10} color={`var(--mantine-color-${getYearColour(year)}-7)`} withShadow={false} />}
                  onClick={() => setSelectedYear(year)}
                  aria-pressed={activeYear === year}
                >
                  {year} ({visits.filter(v => v.visitYear === year).length})
                </Button>
              ))}
            </Group>
          </Card>
        )}

        {/* Map and List */}
        <Grid>
          <Grid.Col span={{ base: 12, md: 8 }}>
            <Card withBorder p={0} radius="md" shadow="sm" h={{ base: 420, md: 600 }}>
              <PlacesMap
                places={visiblePlaces}
                fitKey={activeYear.toString()}
                focus={focus}
                onSelectPlace={(place) => setSelectedVisitId(place.visits[0].id)}
                onAddPlace={(position) => showForm({ position })}
              />
            </Card>
          </Grid.Col>

          <Grid.Col span={{ base: 12, md: 4 }}>
            <PlacesListCard
              visits={visibleVisits}
              onSelectVisit={(visit) => {
                setFocus({ latitude: visit.latitude, longitude: visit.longitude })
                setSelectedVisitId(visit.id)
              }}
            />
          </Grid.Col>
        </Grid>
      </Stack>

      {/* View Place Modal */}
      <ViewPlaceModal
        place={selectedPlace}
        albums={albumsData?.albums ?? []}
        onClose={() => setSelectedVisitId(null)}
        onEditVisit={(visit) => showForm({ visit })}
        onAddVisit={(place) => showForm({ position: { latitude: place.latitude, longitude: place.longitude }, name: place.name, country: place.country })}
      />

      {/* Add and Edit Place Modal */}
      <PlaceFormModal
        key={form.key}
        opened={formOpened}
        onClose={closeForm}
        initial={form.initial}
        onSaved={setFocus}
      />
    </Container>
  )
}
