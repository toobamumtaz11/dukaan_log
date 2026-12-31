import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { parseOrder } from '../api/api';
import MetricCard from '../components/MetricCard';
import OrderCard from '../components/OrderCard';
import ScreenHeader from '../components/ScreenHeader';
import useOrders from '../hooks/useOrders';
import { colors } from '../theme';
import { formatCurrency } from '../utils/format';

export default function CaptureScreen({ onOrderParsed }) {
  const [message, setMessage] = useState('');
  const [parsing, setParsing] = useState(false);
  const { orders, loading, error, refresh } = useOrders();

  const todaySales = useMemo(
    () => orders
      .filter((order) => {
        if (!order.created_at) return false;
        const orderDate = new Date(order.created_at.replace(' ', 'T'));
        return !Number.isNaN(orderDate.getTime()) &&
          orderDate.toDateString() === new Date().toDateString();
      })
      .reduce((total, order) => total + Number(order.total_amount || 0), 0),
    [orders],
  );
  const pendingCod = useMemo(
    () => orders.filter((order) => order.payment_method?.toLowerCase() === 'cod').length,
    [orders],
  );

  const handlePaste = async () => {
    try {
      const clipboardText = await Clipboard.getStringAsync();
      if (clipboardText) {
        setMessage((current) => current ? `${current}\n${clipboardText}` : clipboardText);
      }
    } catch {
      Alert.alert('Could not access clipboard', 'Please paste your order into the text box.');
    }
  };

  const handleAnalyze = async () => {
    if (!message.trim()) {
      Alert.alert('Add an order', 'Paste or type a customer order first.');
      return;
    }

    setParsing(true);
    try {
      const result = await parseOrder(message.trim());
      const rawInput = message.trim();
      setMessage('');
      onOrderParsed({ ...result, raw_input: rawInput });
    } catch (requestError) {
      const detail = requestError?.response?.data?.detail;
      Alert.alert(
        'Could not analyze order',
        typeof detail === 'string' ? detail : 'Please check your connection and try again.',
      );
    } finally {
      setParsing(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <ScreenHeader subtitle="Smart Shop Logger" />

      <View style={styles.metrics}>
        <MetricCard label="Today's sales" value={formatCurrency(todaySales)} icon="↗" />
        <MetricCard label="Pending COD" value={String(pendingCod)} icon="◷" tone="amber" />
      </View>

      <View style={styles.captureCard}>
        <TextInput
          accessibilityLabel="Customer order message"
          multiline
          onChangeText={setMessage}
          placeholder="Paste WhatsApp customer order or type notes..."
          placeholderTextColor={colors.subtle}
          style={styles.input}
          textAlignVertical="top"
          value={message}
        />
        <Pressable
          accessibilityRole="button"
          onPress={handlePaste}
          style={({ pressed }) => [styles.pasteButton, pressed && styles.pressedButton]}
        >
          <View style={styles.pasteContent}>
            <Image
              resizeMode="contain"
              source={require('../assets/paste.png')}
              style={styles.pasteIcon}
            />
            <Text style={styles.pasteText}>Paste</Text>
          </View>
        </Pressable>
      </View>

      <Pressable
        accessibilityRole="button"
        disabled={parsing}
        onPress={handleAnalyze}
        style={({ pressed }) => [
          styles.analyzeButton,
          pressed && styles.pressedButton,
          parsing && styles.disabledButton,
        ]}
      >
        {parsing ? (
          <ActivityIndicator color={colors.surface} />
        ) : (
          <Text style={styles.analyzeText}>✦  Analyze with AI</Text>
        )}
      </Pressable>

      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Recent orders</Text>
        <Text style={styles.subtleText}>{orders.length} total</Text>
      </View>

      {error ? (
        <View style={styles.loadError}>
          <Text style={styles.messageText}>Couldn’t load orders. Check your connection.</Text>
          <Pressable accessibilityRole="button" onPress={refresh} style={styles.retryButton}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : loading ? (
        <ActivityIndicator color={colors.green} style={styles.loader} />
      ) : orders.length ? (
        orders.slice(0, 3).map((order) => <OrderCard key={order.id} order={order} />)
      ) : (
        <Text style={styles.messageText}>Your saved orders will appear here.</Text>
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
    marginBottom: 20,
  },
  captureCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    minHeight: 148,
    padding: 14,
  },
  input: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
    minHeight: 86,
    padding: 0,
  },
  pasteButton: {
    alignItems: 'center',
    alignSelf: 'flex-end',
    backgroundColor: '#F1F5F4',
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: 'center',
    minHeight: 40,
    minWidth: 82,
    paddingHorizontal: 12,
  },
  pasteText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '600',
  },
  pasteContent: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  pasteIcon: {
    height: 18,
    marginRight: 6,
    width: 18,
  },
  sectionHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 22,
    marginBottom: 8,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
  },
  analyzeButton: {
    alignItems: 'center',
    backgroundColor: colors.green,
    borderRadius: 14,
    justifyContent: 'center',
    minHeight: 54,
    marginTop: 10,
  },
  pressedButton: {
    opacity: 0.85,
  },
  disabledButton: {
    opacity: 0.65,
  },
  analyzeText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: '700',
  },
  subtleText: {
    color: colors.muted,
    fontSize: 14,
  },
  messageText: {
    color: colors.muted,
    fontSize: 13,
    paddingVertical: 18,
    textAlign: 'center',
  },
  loader: {
    marginVertical: 22,
  },
  loadError: {
    alignItems: 'center',
  },
  retryButton: {
    backgroundColor: colors.green,
    borderRadius: 12,
    marginBottom: 16,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  retryText: {
    color: colors.surface,
    fontSize: 13,
    fontWeight: '700',
  },
});
