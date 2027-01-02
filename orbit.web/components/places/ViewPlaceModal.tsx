'use client'

import { ActionIcon, Badge, Button, Divider, Group, Image, Modal, Paper, Stack, Text } from '@mantine/core'
import { IconCheck, IconEdit, IconExternalLink, IconMapPin, IconPhoto, IconPlus, IconTrash, IconX } from '@tabler/icons-react'
import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import DeleteConfirmationModal from '@/components/common/DeleteConfirmationModal'
import { useMutationDelete } from '@/helpers/mutations/useMutationDelete'
import notificationHelper from '@/helpers/notificationHelper'
import { formatVisitDates, getYearColour, type Place } from '@/helpers/placeHelper'
import { QueryKeys } from '@/helpers/QueryKeys'
import type { PlaceVisitItem } from '@/interfaces/api/places/GetPlaceVisitsDto'
import type { ShutterStreamAlbumItem } from '@/interfaces/api/places/GetShutterStreamAlbumsDto'

interface ViewPlaceModalProps {
  /** The place to show, or null to close */
  place: Place | null
  albums: ShutterStreamAlbumItem[]
  onClose: () => void
  onEditVisit: (_visit: PlaceVisitItem) => void
  onAddVisit: (_place: Place) => void
}

export default function ViewPlaceModal({ place, albums, onClose, onEditVisit, onAddVisit }: ViewPlaceModalProps) {
  const queryClient = useQueryClient()
  const [shownPlace, setShownPlace] = useState(place)
  const [visitToDelete, setVisitToDelete] = useState<PlaceVisitItem | null>(null)

  // Keeps the last place on show while the modal fades out
  if (place !== null && place !== shownPlace) {
    setShownPlace(place)
  }

  const { mutate: deleteVisit, isPending: isDeleting } = useMutationDelete<number, void>({
    url: (visitId) => `/api/places/DeletePlaceVisit?visitId=${visitId}`,
    queryKey: [QueryKeys.PlaceVisits],
    invalidateQuery: true,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.CalendarEvents] })
      notificationHelper.showSuccessNotification('Success', 'Visit deleted', 3000, <IconCheck />)
      setVisitToDelete(null)
      if (shownPlace?.visits.length === 1) {
        onClose()
      }
    },
    onError: (error) => {
      notificationHelper.showErrorNotification('Error', error.message || 'Failed to delete visit', 3000, <IconX />)
    }
  })

  const renderAlbum = (visit: PlaceVisitItem) => {
    if (visit.shutterStreamAlbumUrl === null) {
      return null
    }

    // A private album isn't in the list, but its link still works for whoever is logged in to ShutterStream
    const album = albums.find(a => a.albumId === visit.shutterStreamAlbumId)

    return (
      <Paper
        component="a"
        href={visit.shutterStreamAlbumUrl}
        target="_blank"
        rel="noreferrer"
        withBorder
        radius="sm"
        style={{ overflow: 'hidden', display: 'block', color: 'inherit', textDecoration: 'none' }}
      >
        {album !== undefined && album.coverImageUrl !== null && (
          <Image src={album.coverImageUrl} alt="" h={180} />
        )}
        <Group justify="space-between" wrap="nowrap" p="xs">
          <Group gap="xs" wrap="nowrap">
            <IconPhoto size="1rem" />
            <Text size="sm" fw={500}>{album?.title ?? 'Photo album'}</Text>
            {album !== undefined && (
              <Text size="xs" c="dimmed">{album.photoCount} {album.photoCount === 1 ? 'photo' : 'photos'}</Text>
            )}
          </Group>
          <IconExternalLink size="1rem" aria-label="Opens in ShutterStream" />
        </Group>
      </Paper>
    )
  }

  return (
    <>
      {/* Makes way for the delete confirmation, and comes back after it */}
      <Modal
        opened={place !== null && visitToDelete === null}
        onClose={onClose}
        title={shownPlace?.name}
        size="lg"
      >
        {shownPlace !== null && (
          <Stack gap="md">
            <Group gap="md">
              {shownPlace.country !== null && (
                <Badge size="lg" variant="light" color="green" leftSection={<IconMapPin size="0.9rem" />}>
                  {shownPlace.country}
                </Badge>
              )}
              <Text size="sm" c="dimmed">
                {shownPlace.visits.length === 1 ? 'Been once' : `Been ${shownPlace.visits.length} times`}
              </Text>
            </Group>

            <Divider />

            {shownPlace.visits.map(visit => (
              <Paper key={visit.id} p="md" withBorder radius="sm">
                <Stack gap="sm">
                  <Group justify="space-between" wrap="nowrap">
                    <Badge variant="light" color={getYearColour(visit.visitYear)} tt="none">
                      {formatVisitDates(visit)}
                    </Badge>
                    <Group gap="xs" wrap="nowrap">
                      <ActionIcon variant="subtle" onClick={() => onEditVisit(visit)} aria-label="Edit visit">
                        <IconEdit size="1rem" />
                      </ActionIcon>
                      <ActionIcon variant="subtle" color="red" onClick={() => setVisitToDelete(visit)} aria-label="Delete visit">
                        <IconTrash size="1rem" />
                      </ActionIcon>
                    </Group>
                  </Group>

                  {visit.notes !== null && (
                    <Text size="sm" style={{ whiteSpace: 'pre-wrap' }}>{visit.notes}</Text>
                  )}

                  {renderAlbum(visit)}
                </Stack>
              </Paper>
            ))}

            <Group justify="space-between">
              <Button variant="light" leftSection={<IconPlus size="1rem" />} onClick={() => onAddVisit(shownPlace)}>
                Add Another Visit
              </Button>
              <Button variant="light" onClick={onClose}>Close</Button>
            </Group>
          </Stack>
        )}
      </Modal>

      <DeleteConfirmationModal
        opened={visitToDelete !== null}
        onClose={() => setVisitToDelete(null)}
        onConfirm={() => visitToDelete !== null && deleteVisit(visitToDelete.id)}
        title="Delete Visit?"
        message="Are you sure you want to delete this visit and its notes? It will come off the map and the calendar. This action cannot be undone."
        isDeleting={isDeleting}
      />
    </>
  )
}
