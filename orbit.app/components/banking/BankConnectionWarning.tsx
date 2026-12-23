import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useBankConnectionStatus } from '@/helpers/bankConnectionHelper';
import { createIndexStyles } from '@/styles/indexStyles';
import { router } from 'expo-router';
import { TouchableOpacity, useColorScheme } from 'react-native';

export function BankConnectionWarning() {
  const isDark = useColorScheme() === 'dark';
  const styles = createIndexStyles(isDark ? 'dark' : 'light');
  const { data } = useBankConnectionStatus();

  const expired = data?.connections.find(c => c.status === 'Expired');
  const connection = expired ?? data?.connections.find(c => c.isExpiringSoon);

  if (connection === undefined) return null;

  const message = expired !== undefined
    ? `${connection.institutionName} has expired and isn't syncing. Tap to reconnect.`
    : `${connection.institutionName} expires in ${connection.daysUntilExpiry} day(s). Tap to reconnect.`;

  return (
    <TouchableOpacity
      accessibilityRole="button"
      style={[
        styles.warningBanner,
        {
          backgroundColor: isDark ? '#7C2D12' : '#FEF3C7',
          borderColor: isDark ? '#EA580C' : '#F59E0B',
        },
      ]}
      onPress={() => router.push('/(stack)/bank-connections')}
    >
      <IconSymbol name="exclamationmark.triangle.fill" size={20} color="#F59E0B" />
      <ThemedText style={[styles.warningText, { color: isDark ? '#FDE68A' : '#92400E' }]}>
        {message}
      </ThemedText>
    </TouchableOpacity>
  );
}
