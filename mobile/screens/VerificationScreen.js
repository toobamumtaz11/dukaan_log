import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { verifyOrder } from '../api/api';
import ScreenHeader from '../components/ScreenHeader';
import { colors } from '../theme';
import { formatCurrency } from '../utils/format';

export default function VerificationScreen({  order, onCancel, onVerified }) {
  const [address, setAddress] = useState(order.customer_address || '');
  const [paymentMethod, setPaymentMethod] = useState(
    order.payment_method?.toLowerCase() === 'paid' ? 'Paid' : 'COD',
  );
  const [items, setItems] = useState(() =>
    (order.items || []).map((item, index) => ({ ...item, key: `item-${index}` })),
  );
  const [saving, setSaving] = useState(false);

  const total = useMemo(
    () => items.reduce(
      (sum, item) => sum + Number(item.qty || 0) * Number(item.unit_price || 0),
      0,
    ),
    [items],
  );

  const updateItem = (key, changes) => {
    setItems((current) =>
      current.map((item) => (item.key === key ? { ...item, ...changes } : item)),
    );
  };

  const handleSave = async () => {
    const verifiedItems = items.map(({ name, qty, unit_price }) => ({
      name: name.trim(),
      qty: Number(qty),
      unit_price: Number(unit_price),
    }));

    if (!address.trim()) {
      Alert.alert('Address required', 'Add a delivery address before saving.');
      return;
    }

    if (
      !verifiedItems.length ||
      verifiedItems.some(
        (item) =>
          !item.name ||
          !Number.isInteger(item.qty) ||
          item.qty < 1 ||
          !Number.isFinite(item.unit_price) ||
          item.unit_price < 0,
      ) ||
      items.some((item) => !String(item.unit_price).trim())
    ) {
      Alert.alert('Check the items', 'Each item needs a name, quantity, and valid price.');
      return;
    }

    setSaving(true);
    try {
      await verifyOrder({
        customer_address: address.trim(),
        payment_method: paymentMethod,
        items: verifiedItems,
        total_amount: total,
        needs_review: false,
        raw_input: order.raw_input || '',
      });
      onVerified();
    } catch (requestError) {
      const detail = requestError?.response?.data?.detail;
      Alert.alert(
        'Could not save order',
        typeof detail === 'string' ? detail : 'Please try again.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.screen}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Pressable accessibilityRole="button" onPress={onCancel} style={styles.backButton}>
          <View style={{ flexDirection: 'row', alignItems: 'center' , gap: 4}}>
          <Image
            accessibilityLabel="Back to capture"
            resizeMode="contain"
            source={require('../assets/left-arrow.png')}
            style={{ width: 12, height: 12 , tintColor: colors.green}}
          />
          <Text style={styles.backText}> Back to capture</Text>
          </View>
        </Pressable>

        <ScreenHeader subtitle="Review before saving" />

        <View style={styles.heading}>
          <View style={[styles.confidenceBadge, order.needs_review && styles.needsReviewBadge]}>
            {order.needs_review ? (
              <Image
                accessibilityLabel="Needs quick check"
                resizeMode="contain"
                source={require('../assets/wall-clock.png')}
                style={styles.badgeIcon}
              />
            ) : null}
            <Text style={[styles.confidenceText, order.needs_review && styles.needsReviewText]}>
              {order.needs_review ? 'Needs quick check' : '✓  High confidence'}
            </Text>
          </View>
          <Text style={styles.title}>Order details extracted!</Text>
          <Text style={styles.subtitle}>Please review and confirm.</Text>
        </View>

        {order.needs_review ? (
          <View style={styles.reviewNotice}>
            <Text style={styles.reviewNoticeText}>
              Please review missing or uncertain details.
            </Text>
          </View>
        ) : null}

        <View style={styles.section}>
          <View style={styles.sectionTitleRow}>
            <Image
              accessibilityLabel="Location"
              resizeMode="contain"
              source={require('../assets/location.png')}
              style={styles.sectionIcon}
            />
            <Text style={styles.sectionTitle}>Delivery address</Text>
          </View>
          <View style={styles.addressField}>
            <TextInput
              accessibilityLabel="Delivery address"
              onChangeText={setAddress}
              placeholder="Enter delivery address"
              style={styles.addressInput}
              value={address}
            />
            <Image
              accessibilityLabel="Edit delivery address"
              resizeMode="contain"
              source={require('../assets/edit-text.png')}
              style={styles.editIcon}
            />
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionTitleRow}>
            <Image
              accessibilityLabel="Money"
              resizeMode="contain"
              source={require('../assets/money.png')}
              style={styles.sectionIcon}
            />
            <Text style={styles.sectionTitle}>Payment method</Text>
          </View>
          <View style={styles.paymentOptions}>
            {['COD', 'Paid'].map((method) => {
              const selected = paymentMethod === method;
              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  key={method}
                  onPress={() => setPaymentMethod(method)}
                  style={[styles.paymentOption, selected && styles.selectedPayment]}
                >
                  <View style={styles.paymentContent}>
                    <Image
                      accessibilityLabel={method === 'COD' ? 'Cash on delivery' : 'Paid'}
                      resizeMode="contain"
                      source={method === 'COD'
                        ? require('../assets/money.png')
                        : require('../assets/checkmark.png')}
                      style={styles.paymentIcon}
                    />
                    <Text style={[styles.paymentText, selected && styles.selectedPaymentText]}>
                      {method}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.itemsHeading}>
          <Text style={styles.sectionTitle}>Items</Text>
          <Text style={styles.itemCount}>{items.length}</Text>
        </View>
        {items.map((item) => (
          <View key={item.key} style={styles.itemCard}>
            <View style={styles.itemNameRow}>
              <View style={styles.itemIcon}>
                <Text style={styles.itemIconText}>▧</Text>
              </View>
              <TextInput
                accessibilityLabel="Item name"
                onChangeText={(name) => updateItem(item.key, { name })}
                placeholder="Item name"
                style={styles.itemName}
                value={item.name}
              />
              <Pressable
                accessibilityLabel="Remove item"
                onPress={() => setItems((current) => current.filter(({ key }) => key !== item.key))}
                style={styles.removeButton}
              >
                <Text style={styles.removeText}>×</Text>
              </Pressable>
            </View>
            <View style={styles.itemControls}>
              <View style={styles.priceField}>
                <Text style={styles.fieldLabel}>Price each</Text>
                <TextInput
                  accessibilityLabel="Unit price"
                  keyboardType="decimal-pad"
                  onChangeText={(unit_price) => updateItem(item.key, { unit_price })}
                  style={styles.priceInput}
                  value={String(item.unit_price)}
                />
              </View>
              <View style={styles.quantityControl}>
                <Text style={styles.fieldLabel}>Quantity</Text>
                <View style={styles.stepper}>
                  <Pressable
                    accessibilityLabel="Decrease quantity"
                    onPress={() =>
                      updateItem(item.key, { qty: Math.max(1, Number(item.qty) - 1) })
                    }
                    style={styles.stepButton}
                  >
                    <Text style={styles.stepText}>−</Text>
                  </Pressable>
                  <Text style={styles.quantity}>{item.qty}</Text>
                  <Pressable
                    accessibilityLabel="Increase quantity"
                    onPress={() => updateItem(item.key, { qty: Number(item.qty) + 1 })}
                    style={styles.stepButton}
                  >
                    <Text style={styles.stepText}>+</Text>
                  </Pressable>
                </View>
              </View>
              <View style={styles.lineTotal}>
                <Text style={styles.fieldLabel}>Total</Text>
                <Text style={styles.lineTotalValue}>
                  {formatCurrency(Number(item.qty || 0) * Number(item.unit_price || 0))}
                </Text>
              </View>
            </View>
          </View>
        ))}

        <Pressable
          accessibilityRole="button"
          onPress={() =>
            setItems((current) => [
              ...current,
              { key: `item-${Date.now()}`, name: '', qty: 1, unit_price: 0 },
            ])
          }
          style={styles.addButton}
        >
          <Text style={styles.addText}>＋  Add item</Text>
        </Pressable>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total amount</Text>
          <Text style={styles.totalValue}>
            {Number.isFinite(total) ? formatCurrency(total) : 'Check item details'}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          disabled={saving}
          onPress={handleSave}
          style={[styles.confirmButton, saving && styles.disabledButton]}
        >
          {saving ? (
            <ActivityIndicator color={colors.surface} />
          ) : (
            <View style={styles.confirmContent}>
              <Text style={styles.confirmIcon}>✓</Text>
              <Text style={styles.confirmText}>Confirm &amp; Save Order</Text>
            </View>
          )}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 18,
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 12,
    justifyContent: 'center',
    minHeight: 48,
    paddingVertical: 4,
  },
  backText: {
    color: colors.green,
    fontSize: 14,
    fontWeight: '700',
  },
  heading: {
    marginBottom: 18,
  },
  confidenceBadge: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.greenLight,
    borderRadius: 18,
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  confidenceText: {
    color: colors.greenDark,
    fontSize: 12,
    fontWeight: '700',
  },
  needsReviewBadge: {
    backgroundColor: colors.amberLight,
  },
  needsReviewText: {
    color: colors.amber,
  },
  badgeIcon: {
    height: 13,
    width: 16,
    tintColor: colors.amber,
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '700',
  },
  subtitle: {
    color: colors.muted,
    fontSize: 14,
    marginTop: 5,
  },
  reviewNotice: {
    backgroundColor: colors.amberLight,
    borderRadius: 12,
    marginBottom: 16,
    padding: 12,
  },
  reviewNoticeText: {
    color: colors.amber,
    fontSize: 13,
    fontWeight: '600',
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 8,
  },
  sectionTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 7,
  },
  sectionIcon: {
    height: 15,
    marginBottom: 6,
    width: 18,
    // color: colors.muted,
  },
  section: {
    marginBottom: 16,
  },
  addressInput: {
    flex: 1,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: 15,
    minHeight: 48,
    paddingHorizontal: 12,
    paddingVertical: 0,
  },
  addressField: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
  },
  editIcon: {
    height: 18,
    marginHorizontal: 12,
    width: 18,
  },
  paymentOptions: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 0,
  },
  paymentOption: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 24,
    borderWidth: 1,
    flex: 1,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: 8,
  },
  selectedPayment: {
    backgroundColor: colors.green,
    borderColor: colors.green,
  },
  paymentText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
  },
  paymentContent: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 7,
  },
  paymentIcon: {
    height: 18,
    width: 18,
  },
  selectedPaymentText: {
    color: colors.surface,
  },
  itemsHeading: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  itemCount: {
    color: colors.muted,
    fontSize: 12,
    marginBottom: 9,
  },
  itemCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 9,
    padding: 12,
  },
  itemIcon: {
    alignItems: 'center',
    backgroundColor: colors.greenLight,
    borderRadius: 10,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  itemIconText: {
    color: colors.greenDark,
    fontSize: 20,
  },
  itemName: {
    flex: 1,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
    paddingBottom: 8,
  },
  itemNameRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  removeButton: {
    alignItems: 'center',
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  removeText: {
    color: colors.muted,
    fontSize: 22,
  },
  itemControls: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    gap: 8,
  },
  priceField: {
    flex: 1,
    minWidth: 60,
  },
  fieldLabel: {
    color: colors.muted,
    fontSize: 14,
    marginBottom: 5,
  },
  priceInput: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
    minWidth: 70,
    padding: 0,
  },
  quantityControl: {
    // alignItems: 'flex-end',
    marginRight: 8,
  },
  stepper: {
    alignItems: 'center',
    backgroundColor: '#F3F5F4',
    borderRadius: 10,
    flexDirection: 'row',
    height: 44,
  },
  stepButton: {
    alignItems: 'center',
    height: 40,
    justifyContent: 'center',
    width: 38,
  },
  stepText: {
    color: colors.text,
    fontSize: 19,
    fontWeight: '700',
  },
  quantity: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
    minWidth: 20,
    textAlign: 'center',
  },
  lineTotal: {
    alignItems: 'flex-end',
    minWidth: 66,
  },
  lineTotalValue: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  addButton: {
    alignItems: 'center',
    backgroundColor: '#F0F2EF',
    borderRadius: 12,
    marginBottom: 8,
    minHeight: 48,
    justifyContent: 'center',
  },
  addText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '700',
  },
  footer: {
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  totalRow: {
    alignItems: 'center',
    backgroundColor: colors.greenLight,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  totalLabel: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  totalValue: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  confirmButton: {
    alignItems: 'center',
    backgroundColor: colors.green,
    borderRadius: 14,
    justifyContent: 'center',
    minHeight: 52,
    marginBottom: 8,
  },
  disabledButton: {
    opacity: 0.65,
  },
  confirmText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: '700',
  },
  confirmContent: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  confirmIcon: {
    color: colors.surface,
    fontSize: 20,
    fontWeight: '800',
    marginRight: 8,
  },
});
