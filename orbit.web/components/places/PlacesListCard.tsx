'use client'

import { Badge, Card, ColorSwatch, Divider, Group, Paper, ScrollArea, Stack, Text, TextInput, ThemeIcon, Title, UnstyledButton } from '@mantine/core'
import { IconNote, IconPhoto, IconRoute, IconSearch } from '@tabler/icons-react'
import { useState } from 'react'
import type { PlaceVisitItem } from '@/interfaces/api/places/GetPlaceVisitsDto'
import { formatVisitDates, getYearColour } from '@/helpers/placeHelper'

interface PlacesListCardProps {
  visits: PlaceVisitItem[]
  onSelectVisit: (_visit: PlaceVisitItem) => void
}

export default function PlacesListCard({ visits, onSelectVisit }: PlacesListCardProps) {
  const [searchQuery, setSearchQuery] = useState('')

  const search = searchQuery.trim().toLowerCase()
  const matchingVisits = visits.filter(v =>
    [v.placeName, v.country, v.notes].some(text => text?.toLowerCase().includes(search))
  )
  const years = [...new Set(matchingVisits.map(v => v.visitYear))]

  return (
    <Card withBorder p="lg" radius="md" shadow="sm" h="100%">
      <Group justify="space-between" mb="md">
        <Group gap="xs">
          <ThemeIcon size="lg" radius="md" variant="light" color="green">
            <IconRoute size="1.2rem" />
          </ThemeIcon>
          <Title order={2} size="h4">Visits</Title>
        </Group>
        <Badge variant="light">{matchingVisits.length} {matchingVisits.length === 1 ? 'visit' : 'visits'}</Badge>
      </Group>

      <TextInput
        placeholder="Search places and notes..."
        aria-label="Search places and notes"
        leftSection={<IconSearch size="1rem" />}
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.currentTarget.value)}
        mb="md"
      />

      <Divider mb="md" />

      {matchingVisits.length === 0 ? (
        <Text c="dimmed" ta="center" py="xl" size="sm">
          {visits.length === 0 ? 'Nowhere yet. Click the map to add your first place!' : 'No visits match your search'}
        </Text>
      ) : (
        <ScrollArea h={430} offsetScrollbars viewportProps={{ tabIndex: 0, 'aria-label': 'Visits' }}>
          <Stack gap="md">
            {years.map(year => (
              <Stack key={year} gap="xs">
                <Group gap="xs">
                  <ColorSwatch size={12} color={`var(--mantine-color-${getYearColour(year)}-7)`} withShadow={false} />
                  <Text size="sm" fw={600}>{year}</Text>
                </Group>
                {matchingVisits.filter(v => v.visitYear === year).map(visit => (
                  <UnstyledButton key={visit.id} onClick={() => onSelectVisit(visit)}>
                    <Paper p="xs" withBorder radius="sm">
                      <Group justify="space-between" wrap="nowrap" gap="xs">
                        <div style={{ minWidth: 0 }}>
                          <Text size="sm" fw={600} truncate>{visit.placeName}</Text>
                          <Text size="xs" c="dimmed" truncate>
                            {[visit.country, visit.startDate !== null ? formatVisitDates(visit) : null].filter(Boolean).join(' · ')}
                          </Text>
                        </div>
                        <Group gap={4} wrap="nowrap" c="dimmed">
                          {visit.notes !== null && <IconNote size="1rem" aria-label="Has notes" />}
                          {visit.shutterStreamAlbumId !== null && <IconPhoto size="1rem" aria-label="Has a photo album" />}
                        </Group>
                      </Group>
                    </Paper>
                  </UnstyledButton>
                ))}
              </Stack>
            ))}
          </Stack>
        </ScrollArea>
      )}
    </Card>
  )
}
