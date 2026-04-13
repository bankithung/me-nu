import React from 'react';
import { StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { Card, Text } from '@components/common';
import { colors, spacing } from '@theme/index';

export interface TableCardProps {
  tableNumber: string;
  qrValue: string;
  onPress?: () => void;
}

export const TableCard: React.FC<TableCardProps> = ({
  tableNumber,
  qrValue,
  onPress,
}) => {
  return (
    <Card onPress={onPress} padded={false} style={styles.card}>
      <View style={styles.qrWrap}>
        <QRCode value={qrValue} size={72} backgroundColor={colors.background} />
      </View>
      <View style={styles.info}>
        <Text variant="caption" color="textSecondary">TABLE</Text>
        <Text variant="heading">{tableNumber}</Text>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  qrWrap: {
    backgroundColor: colors.background,
    padding: spacing.xs,
    borderRadius: 6,
  },
  info: {
    marginLeft: spacing.base,
    flex: 1,
  },
});
