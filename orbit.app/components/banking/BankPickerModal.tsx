import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { authApiClient } from '@/helpers/apiClient';
import { QueryKeys } from '@/helpers/QueryKeys';
import { GoCardlessInstitution } from '@/interfaces/api/banking/GoCardlessInstitution';
import { createCommonStyles } from '@/styles/commonStyles';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { ActivityIndicator, FlatList, Modal, TextInput, TouchableOpacity, useColorScheme, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface BankPickerModalProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (institutionId: string) => void;
}

export function BankPickerModal({ visible, onClose, onSelect }: BankPickerModalProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const styles = createCommonStyles(colorScheme);
  const [search, setSearch] = useState('');

  const { data: institutions, isLoading, isError } = useQuery({
    queryKey: [QueryKeys.BankInstitutions],
    queryFn: async () => {
      const response = await authApiClient.get<GoCardlessInstitution[]>('/api/GoCardless/GetInstitutions?country=GB');
      if (response.status >= 400) {
        throw new Error('Failed to load banks');
      }
      return response.data;
    },
    enabled: visible,
  });

  const matches = institutions?.filter(i => i.name.toLowerCase().includes(search.trim().toLowerCase())) ?? [];

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <ThemedView style={{ flex: 1, padding: 16 }}>
          <View style={styles.sectionHeader}>
            <ThemedText type="subtitle">Select Your Bank</ThemedText>
            <TouchableOpacity onPress={onClose} accessibilityLabel="Close" hitSlop={12}>
              <IconSymbol name="xmark" size={24} color={colors.icon} />
            </TouchableOpacity>
          </View>
          <TextInput
            placeholder="Search for your bank..."
            placeholderTextColor={colors.icon}
            value={search}
            onChangeText={setSearch}
            autoCorrect={false}
            style={[styles.listItem, { color: colors.text, marginBottom: 12 }]}
          />
          {isLoading ? (
            <ActivityIndicator size="large" color={colors.tint} />
          ) : (
            <FlatList
              data={matches}
              keyExtractor={i => i.id}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ gap: 8 }}
              ListEmptyComponent={<ThemedText>{isError ? 'Failed to load banks' : 'No banks found'}</ThemedText>}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.listItem} onPress={() => onSelect(item.id)}>
                  <ThemedText>{item.name}</ThemedText>
                </TouchableOpacity>
              )}
            />
          )}
        </ThemedView>
      </SafeAreaView>
    </Modal>
  );
}
