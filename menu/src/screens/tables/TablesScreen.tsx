import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Config from 'react-native-config';

import {
  Button,
  EmptyState,
  Icon,
  Input,
  SafeArea,
  Text,
} from '@components/common';
import { TableCard } from '@components/tables/TableCard';
import { colors, radius, spacing } from '@theme/index';
import { useAuthStore, selectRestaurantId } from '@stores/useAuthStore';
import { createTable, listTables } from '@services/tables';
import { Table } from '@app-types/index';
import { tableSchema, TableInput } from '@utils/validation';
import { TablesStackParamList } from '@navigation/types';
import { CUSTOMER_MENU_URL_BASE } from '@utils/constants';

type Nav = NativeStackNavigationProp<TablesStackParamList, 'TablesList'>;

export const buildQrUrl = (restaurantId: string, qrToken: string): string => {
  const base = Config.CUSTOMER_MENU_URL_BASE || CUSTOMER_MENU_URL_BASE;
  return `${base}/${restaurantId}?table=${qrToken}`;
};

export const TablesScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const restaurantId = useAuthStore(selectRestaurantId);

  const [tables, setTables] = useState<Table[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { control, handleSubmit, reset, formState: { errors } } = useForm<TableInput>({
    resolver: zodResolver(tableSchema),
    defaultValues: { table_number: '' },
  });

  const load = useCallback(async () => {
    if (!restaurantId) return;
    setError(null);
    try {
      const list = await listTables(restaurantId);
      setTables(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tables');
    } finally {
      setLoading(false);
    }
  }, [restaurantId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const openCreate = () => {
    const nextNumber = String(tables.length + 1);
    reset({ table_number: nextNumber });
    setModalOpen(true);
  };

  const onSubmit = async (values: TableInput) => {
    if (!restaurantId) return;
    setSubmitting(true);
    setError(null);
    try {
      const created = await createTable({
        restaurant_id: restaurantId,
        table_number: values.table_number,
      });
      setTables(ts => [...ts, created]);
      setModalOpen(false);
      navigation.navigate('QrDetail', { tableId: created.id });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create table');
    } finally {
      setSubmitting(false);
    }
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

  return (
    <SafeArea>
      {error ? (
        <View style={styles.errorBanner}>
          <Text variant="caption" color="error">{error}</Text>
        </View>
      ) : null}

      {tables.length === 0 ? (
        <EmptyState
          title="No tables yet"
          message="Create a table and we'll generate a unique QR code customers can scan."
          actionLabel="Add table"
          onAction={openCreate}
        />
      ) : (
        <FlatList
          data={tables}
          keyExtractor={t => t.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <TableCard
              tableNumber={item.table_number}
              qrValue={buildQrUrl(item.restaurant_id, item.qr_token)}
              onPress={() =>
                navigation.navigate('QrDetail', { tableId: item.id })
              }
            />
          )}
        />
      )}

      <Pressable
        onPress={openCreate}
        style={styles.fab}
        accessibilityRole="button"
        accessibilityLabel="Add table"
      >
        <Icon name="add" size={28} color="textOnPrimary" />
      </Pressable>

      <Modal
        transparent
        animationType="slide"
        visible={modalOpen}
        onRequestClose={() => setModalOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setModalOpen(false)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <Text variant="heading" style={styles.sheetTitle}>New table</Text>
            <Controller
              control={control}
              name="table_number"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Table number"
                  placeholder="1, 2, A-1, …"
                  autoFocus
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.table_number?.message}
                />
              )}
            />
            <Button
              title={submitting ? 'Creating…' : 'Create & show QR'}
              onPress={handleSubmit(onSubmit)}
              loading={submitting}
              disabled={submitting}
              fullWidth
            />
            <Button
              title="Cancel"
              variant="ghost"
              onPress={() => setModalOpen(false)}
              disabled={submitting}
              fullWidth
              style={styles.cancelBtn}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </SafeArea>
  );
};

const styles = StyleSheet.create({
  list: {
    padding: spacing.base,
    paddingBottom: spacing.huge,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBanner: {
    backgroundColor: colors.errorLight,
    marginHorizontal: spacing.base,
    padding: spacing.md,
    borderRadius: radius.md,
    marginTop: spacing.sm,
  },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
  },
  sheetTitle: {
    marginBottom: spacing.base,
  },
  cancelBtn: {
    marginTop: spacing.xs,
  },
});
