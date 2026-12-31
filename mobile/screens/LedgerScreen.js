import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import MetricCard from '../components/MetricCard';
import OrderCard from '../components/OrderCard';
import ScreenHeader from '../components/ScreenHeader';
import useOrders from '../hooks/useOrders';
import { colors } from '../theme';
import { formatCurrency } from '../utils/format';

const filters = ['All', 'COD', 'Paid'];

export default function LedgerScreen() {
  const [filter, setFilter] = useState('All');
  const { orders, loading, error, refresh } = useOrders();

  const filteredOrders = useMemo(
    () => filter === 'All'
      ? orders
      : orders.filter((order) => order.payment_method?.toLowerCase() === filter.toLowerCase()),
    [filter, orders],
  );
  const total = useMemo(
    () => orders.reduce((sum, order) => sum + Number(order.total_amount || 0), 0),
    [orders],
  );

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <ScreenHeader subtitle="Shop Ledger"  />

      <View style={styles.metrics}>
        <MetricCard label="Total sales (Rs.)" value={formatCurrency(total)} icon="↗" />
        <MetricCard label="Total orders" value={String(orders.length)} icon="▤" tone="blue" />
      </View>

      <View style={styles.filters}>
        {filters.map((item) => {
          const active = filter === item;
          return (
            <Pressable
              accessibilityRole="button"
              key={item}
              onPress={() => setFilter(item)}
              style={[styles.filterButton, active && styles.activeFilter]}
            >
              <Text style={[styles.filterText, active && styles.activeFilterText]}>{item}</Text>
            </Pressable>
          );
        })}
      </View>

      {loading ? (
        <ActivityIndicator color={colors.green} style={styles.loader} />
      ) : error ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Couldn’t load your ledger</Text>
          <Pressable accessibilityRole="button" onPress={refresh} style={styles.retryButton}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : filteredOrders.length ? (
        filteredOrders.map((order) => <OrderCard key={order.id} order={order} />)
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No {filter === 'All' ? '' : `${filter} `}orders yet</Text>
          <Text style={styles.emptyText}>New orders will show up here after you capture them.</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    paddingBottom: 20,
  },
  metrics: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 18,
  },
  filters: {
    flexDirection: 'row',
    gap: 9,
    marginBottom: 12,
  },
  filterButton: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 20,
    borderWidth: 1,
    minHeight: 35,
    minWidth: 44,
    justifyContent: 'center',
    paddingHorizontal: 26,
  },
  activeFilter: {
    backgroundColor: colors.green,
    borderColor: colors.green,
  },
  filterText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
  },
  activeFilterText: {
    color: colors.surface,
  },
  loader: {
    marginTop: 32,
  },
  emptyState: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 48,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptyText: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 7,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: colors.green,
    borderRadius: 12,
    marginTop: 14,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  retryText: {
    color: colors.surface,
    fontSize: 13,
    fontWeight: '700',
  },
});
