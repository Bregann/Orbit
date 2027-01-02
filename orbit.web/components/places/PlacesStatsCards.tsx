'use client'

import { Grid, Card, Text, Group, ThemeIcon } from '@mantine/core'
import { IconCalendar, IconMapPin, IconPhoto, IconWorld } from '@tabler/icons-react'
import type { PlaceVisitItem } from '@/interfaces/api/places/GetPlaceVisitsDto'
import { groupVisitsIntoPlaces } from '@/helpers/placeHelper'

interface PlacesStatsCardsProps {
  visits: PlaceVisitItem[]
}

export default function PlacesStatsCards({ visits }: PlacesStatsCardsProps) {
  const currentYear = new Date().getFullYear()
  const countries = new Set(visits.map(v => v.country).filter(c => c !== null))

  const stats = [
    { label: 'Places Visited', value: groupVisitsIntoPlaces(visits).length, icon: IconMapPin, colour: 'green' },
    { label: 'Countries', value: countries.size, icon: IconWorld, colour: 'blue' },
    { label: `Visits in ${currentYear}`, value: visits.filter(v => v.visitYear === currentYear).length, icon: IconCalendar, colour: 'violet' },
    { label: 'Photo Albums', value: new Set(visits.map(v => v.shutterStreamAlbumId).filter(id => id !== null)).size, icon: IconPhoto, colour: 'orange' }
  ]

  return (
    <Grid>
      {stats.map(stat => (
        <Grid.Col key={stat.label} span={{ base: 12, xs: 6, md: 3 }}>
          <Card withBorder p="lg" radius="md" shadow="sm">
            <Group justify="space-between" mb="xs">
              <Text size="sm" c="dimmed" fw={500}>{stat.label}</Text>
              <ThemeIcon size="lg" radius="md" variant="light" color={stat.colour}>
                <stat.icon size="1.2rem" />
              </ThemeIcon>
            </Group>
            <Text size="xl" fw={700}>{stat.value}</Text>
          </Card>
        </Grid.Col>
      ))}
    </Grid>
  )
}
