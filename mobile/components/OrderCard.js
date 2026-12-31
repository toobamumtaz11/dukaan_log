import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';
import { formatCurrency, formatOrderDate } from '../utils/format';

export default function OrderCard({ order }) {
  console.log('Rendering OrderCard for order:', order); // Debugging line to check if the component is re-rendering
  const isPaid = order.payment_method?.toLowerCase() === 'paid';
  const itemSummary = order.items?.length
    ? order.items
      .map((item) => `${item.qty ?? item.quantity} × ${item.name ?? item.item_name}`)
      .join(', ')
    : order.raw_input;

  return (
    <View style={styles.card}>
      <View style={styles.receipt}>
        <Image
          accessibilityLabel="Grocery cart"
          resizeMode="contain"
          source={require('../assets/grocery.gif')}
          style={styles.groceryImage}
        />
      </View>
      <View style={styles.details}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={1}>
            Order #{order.id}
          </Text>
          <View style={[styles.badge, isPaid ? styles.paidBadge : styles.codBadge]}>
            <Text style={[styles.badgeText, isPaid ? styles.paidText : styles.codText]}>
              {isPaid ? 'Paid' : order.payment_method || 'COD'}
            </Text>
          </View>
        </View>
        <Text style={styles.description} numberOfLines={2}>
          {itemSummary || 'Order details not available'}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {formatOrderDate(order.created_at)}
        </Text>
      </View>
      <Text style={styles.amount}>{formatCurrency(order.total_amount)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 10,
    minHeight: 82,
    padding: 10,
  },
  receipt: {
    alignItems: 'center',
    backgroundColor: '#F0F3F1',
    borderRadius: 12,
    height: 50,
    justifyContent: 'center',
    marginRight: 10,
    width: 50,
  },
  groceryImage: {
    height: 42,
    width: 42,
  },
  details: {
    flex: 1,
    minWidth: 0,
  },
  titleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  title: {
    color: colors.text,
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    marginRight: 6,
  },
  badge: {
    borderRadius: 12,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  paidBadge: {
    backgroundColor: colors.greenLight,
  },
  codBadge: {
    backgroundColor: colors.amberLight,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  paidText: {
    color: colors.green,
  },
  codText: {
    color: colors.amber,
  },
  description: {
    color: colors.text,
    fontSize: 12,
    lineHeight: 16,
  },
  meta: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 4,
  },
  amount: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 8,
    fontVariant: ['tabular-nums'],
  },
});
