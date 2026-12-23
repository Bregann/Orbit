import { BankPickerModal } from '@/components/banking/BankPickerModal';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useBankConnectionStatus } from '@/helpers/bankConnectionHelper';
import { useMutationPost } from '@/helpers/mutations/useMutationPost';
import { QueryKeys } from '@/helpers/QueryKeys';
import {
  GoCardlessCompleteConnectionRequest,
  GoCardlessInitiateConnectionRequest,
  GoCardlessInitiateConnectionResponse,
} from '@/interfaces/api/banking/GoCardlessConnectionRequests';
import { GoCardlessBankConnectionDto } from '@/interfaces/api/banking/GoCardlessConnectionStatusDto';
import { createCommonStyles } from '@/styles/commonStyles';
import { useLocalSearchParams } from 'expo-router';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Linking, ScrollView, TouchableOpacity, useColorScheme, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Kept outside the component so a remount can't submit the same bank approval twice
const handledRefs = new Set<string>();

const getStatus = (connection: GoCardlessBankConnectionDto) => {
  if (connection.status === 'Expired') return { label: 'Expired', colour: '#EF4444' };
  if (connection.isExpiringSoon) return { label: `Expires in ${connection.daysUntilExpiry} day(s)`, colour: '#F59E0B' };
  return { label: `Active, ${connection.daysUntilExpiry} days left`, colour: '#10B981' };
};

export default function BankConnectionsScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const styles = createCommonStyles(colorScheme);
  // Set when the bank sends the user back through the web callback page
  const { ref: returnedRef, error: returnedError } = useLocalSearchParams<{ ref?: string; error?: string }>();

  const [showPicker, setShowPicker] = useState(false);
  const [pendingRequisitionId, setPendingRequisitionId] = useState<string | null>(null);

  const { data, isLoading, isError, refetch } = useBankConnectionStatus();

  const { mutate: complete, isPending: isCompleting } = useMutationPost<GoCardlessCompleteConnectionRequest, void>({
    url: '/api/GoCardless/CompleteConnection',
    queryKey: [QueryKeys.BankConnectionStatus],
    invalidateQuery: true,
    onSuccess: () => {
      setPendingRequisitionId(null);
      Alert.alert('Bank Connected', 'Transactions will sync within the hour.');
    },
    onError: () => Alert.alert('Not Connected', "Your bank hasn't confirmed the connection. Please try reconnecting."),
  });

  const { mutate: initiate, isPending: isInitiating } = useMutationPost<
    GoCardlessInitiateConnectionRequest,
    GoCardlessInitiateConnectionResponse
  >({
    url: '/api/GoCardless/InitiateConnection',
    queryKey: [QueryKeys.BankConnectionStatus],
    invalidateQuery: true,
    onSuccess: (response) => {
      if (response === undefined) return;
      setPendingRequisitionId(response.requisitionId);
      Linking.openURL(response.authorizationUrl).catch(() => {
        Alert.alert('Error', "Couldn't open your bank's page");
      });
    },
    onError: () => Alert.alert('Error', 'Failed to start the bank connection'),
  });

  useEffect(() => {
    if (returnedRef === undefined || handledRefs.has(returnedRef)) return;
    handledRefs.add(returnedRef);

    if (returnedError !== undefined) {
      Alert.alert('Not Connected', 'The bank connection was cancelled or refused.');
      return;
    }

    complete({ requisitionId: returnedRef });
  }, [returnedRef, returnedError, complete]);

  const isBusy = isInitiating || isCompleting;
  const connect = (institutionId: string) => {
    setShowPicker(false);
    initiate({ institutionId, isMobile: true });
  };

  // One approval covers every account at a bank, so show one Reconnect button per bank
  const connections = data?.connections ?? [];
  const banks = [...new Set(connections.map(c => c.institutionId))]
    .map(id => connections.filter(c => c.institutionId === id));

  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <ThemedView style={{ flex: 1 }}>
        <ScrollView style={{ paddingHorizontal: 16, paddingTop: 16 }}>
          <View style={styles.header}>
            <ThemedText type="title">Bank Connections</ThemedText>
            <ThemedText style={styles.subtitle}>Banks need re-approving every 90 days</ThemedText>
          </View>

          {isBusy && <ActivityIndicator size="large" color={colors.tint} style={{ marginBottom: 16 }} />}

          {pendingRequisitionId !== null && !isBusy && (
            <TouchableOpacity
              style={[styles.listItem, { marginBottom: 16, borderWidth: 1, borderColor: '#3B82F6' }]}
              onPress={() => complete({ requisitionId: pendingRequisitionId })}
            >
              <ThemedText style={{ fontWeight: '600' }}>Approved it with your bank?</ThemedText>
              <ThemedText style={{ fontSize: 12 }}>Tap here if Orbit didn&apos;t finish connecting by itself</ThemedText>
            </TouchableOpacity>
          )}

          {isLoading && <ActivityIndicator size="large" color={colors.tint} />}

          {isError && (
            <TouchableOpacity style={styles.listItem} onPress={() => refetch()}>
              <ThemedText>Failed to load bank connections. Tap to retry.</ThemedText>
            </TouchableOpacity>
          )}

          <View style={{ gap: 12 }}>
            {banks.map(accounts => (
              <View key={accounts[0].institutionId} style={styles.card}>
                <ThemedText style={{ fontWeight: '600' }}>{accounts[0].institutionName}</ThemedText>
                {accounts.map(account => {
                  const status = getStatus(account);
                  return (
                    <View key={account.id} style={{ marginTop: 8 }}>
                      <ThemedText style={{ fontSize: 13 }}>
                        {account.accountName ?? `Account ${account.accountId.substring(0, 8)}...`}
                      </ThemedText>
                      <ThemedText style={{ fontSize: 13, color: status.colour }}>{status.label}</ThemedText>
                      {account.lastSuccessfulSync !== null && (
                        <ThemedText style={{ fontSize: 12, opacity: 0.6 }}>
                          Last sync: {moment(account.lastSuccessfulSync).format('D MMM YYYY HH:mm')}
                        </ThemedText>
                      )}
                      {account.lastSyncError !== null && (
                        <ThemedText style={{ fontSize: 12, color: '#EF4444' }}>
                          Sync error: {account.lastSyncError}
                        </ThemedText>
                      )}
                    </View>
                  );
                })}
                <TouchableOpacity
                  style={[styles.listItem, { marginTop: 12, alignItems: 'center', opacity: isBusy ? 0.5 : 1 }]}
                  disabled={isBusy}
                  onPress={() => connect(accounts[0].institutionId)}
                >
                  <ThemedText style={{ fontWeight: '600' }}>Reconnect</ThemedText>
                </TouchableOpacity>
              </View>
            ))}
          </View>

          <TouchableOpacity
            style={[styles.listItem, { marginVertical: 16, alignItems: 'center', opacity: isBusy ? 0.5 : 1 }]}
            disabled={isBusy}
            onPress={() => setShowPicker(true)}
          >
            <ThemedText style={{ fontWeight: '600' }}>
              {banks.length > 0 ? 'Connect Another Bank' : 'Connect Bank Account'}
            </ThemedText>
          </TouchableOpacity>
        </ScrollView>
      </ThemedView>

      <BankPickerModal visible={showPicker} onClose={() => setShowPicker(false)} onSelect={connect} />
    </SafeAreaView>
  );
}
