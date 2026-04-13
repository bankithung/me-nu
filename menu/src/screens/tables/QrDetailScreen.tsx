import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import ViewShot from 'react-native-view-shot';
import Share from 'react-native-share';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import {
  Button,
  Card,
  Icon,
  SafeArea,
  Text,
} from '@components/common';
import { colors, radius, spacing } from '@theme/index';
import { deleteTable, getTable } from '@services/tables';
import { Table } from '@app-types/index';
import { TablesStackParamList } from '@navigation/types';
import { buildQrUrl } from './TablesScreen';

type Nav = NativeStackNavigationProp<TablesStackParamList, 'QrDetail'>;
type Route = RouteProp<TablesStackParamList, 'QrDetail'>;

export const QrDetailScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { tableId } = route.params;

  const [table, setTable] = useState<Table | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const viewRef = useRef<ViewShot>(null);

  useEffect(() => {
    const run = async () => {
      try {
        const t = await getTable(tableId);
        setTable(t);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load table');
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [tableId]);

  const handleShare = async () => {
    if (!viewRef.current?.capture) return;
    try {
      const uri = await viewRef.current.capture();
      await Share.open({
        url: uri,
        type: 'image/png',
        failOnCancel: false,
        title: `Table ${table?.table_number}`,
      });
    } catch (err: unknown) {
      if (err instanceof Error && err.message.toLowerCase().includes('cancel')) return;
      Alert.alert('Share failed', err instanceof Error ? err.message : 'Unknown error');
    }
  };

  const handleDelete = () => {
    if (!table) return;
    Alert.alert(
      `Delete table ${table.table_number}?`,
      'The QR code will stop working. Active orders remain.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteTable(table.id);
              navigation.goBack();
            } catch (err) {
              setError(err instanceof Error ? err.message : 'Could not delete');
            }
          },
        },
      ],
    );
  };

  if (loading) {
    return (
      <SafeArea>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeArea>
    );
  }

  if (!table) {
    return (
      <SafeArea padded>
        <Text variant="heading">Table not found</Text>
        {error ? <Text variant="caption" color="error">{error}</Text> : null}
      </SafeArea>
    );
  }

  const qrUrl = buildQrUrl(table.restaurant_id, table.qr_token);

  return (
    <SafeArea>
      <ScrollView contentContainerStyle={styles.scroll}>
        <ViewShot
          ref={viewRef}
          options={{ format: 'png', quality: 1.0, result: 'tmpfile' }}
        >
          <Card padded style={styles.qrCard}>
            <Text variant="caption" color="textSecondary">TABLE</Text>
            <Text variant="display" color="primary" style={styles.tableNumber}>
              {table.table_number}
            </Text>
            <View style={styles.qrWrap}>
              <QRCode
                value={qrUrl}
                size={240}
                backgroundColor={colors.background}
                color={colors.secondary}
              />
            </View>
            <Text variant="caption" color="textMuted" align="center" style={styles.hint}>
              Scan with any phone camera
            </Text>
          </Card>
        </ViewShot>

        <View style={styles.urlBox}>
          <Text variant="caption" color="textSecondary">Menu URL</Text>
          <Text variant="caption" color="text" selectable style={styles.url}>
            {qrUrl}
          </Text>
        </View>

        {error ? (
          <View style={styles.errorBanner}>
            <Text variant="caption" color="error">{error}</Text>
          </View>
        ) : null}

        <Button
          title="Share / Print"
          onPress={handleShare}
          variant="primary"
          fullWidth
          leftIcon={<Icon name="ios-share" size={18} color="textOnPrimary" />}
          style={styles.shareBtn}
        />
        <Button
          title="Delete table"
          variant="ghost"
          onPress={handleDelete}
          fullWidth
          style={styles.deleteBtn}
        />
      </ScrollView>
    </SafeArea>
  );
};

const styles = StyleSheet.create({
  scroll: {
    padding: spacing.base,
    paddingBottom: spacing.xxxl,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrCard: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  tableNumber: {
    marginBottom: spacing.lg,
  },
  qrWrap: {
    padding: spacing.base,
    backgroundColor: colors.background,
    borderRadius: radius.md,
  },
  hint: {
    marginTop: spacing.base,
  },
  urlBox: {
    backgroundColor: colors.surfaceAlt,
    padding: spacing.md,
    borderRadius: radius.md,
    marginTop: spacing.base,
  },
  url: {
    marginTop: spacing.xxs,
    fontFamily: 'monospace',
  },
  errorBanner: {
    backgroundColor: colors.errorLight,
    padding: spacing.md,
    borderRadius: radius.md,
    marginTop: spacing.base,
  },
  shareBtn: {
    marginTop: spacing.lg,
  },
  deleteBtn: {
    marginTop: spacing.sm,
  },
});
