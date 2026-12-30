import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { UserDTO } from '@vgym/shared';
import { mobileApi } from '../api/client';
import { useCart } from '../store/CartContext';
import { Icon } from '../components/Icon';
import { useToast } from '../components/ToastProvider';
import { COLORS } from '../theme';

interface Props {
  user: UserDTO;
  onBack?: () => void;
}

export const CartCheckoutScreen: React.FC<Props> = ({ user, onBack }) => {
  const { items, totalPrice, updateQuantity, removeFromCart, clearCart } = useCart();
  const toast = useToast();
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    if (items.length === 0) return;
    if (!address.trim() || !city.trim() || !zipCode.trim()) {
      toast.error('Please enter delivery address, city, and ZIP code.');
      return;
    }

    setLoading(true);
    try {
      const res = await mobileApi.createAndVerifyStubOrder({
        items: items.map((i) => ({ serviceId: i.service.id, quantity: i.quantity })),
        shippingAddress: {
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          phone: user.phone || '+919999999999',
          address: address.trim(),
          city: city.trim(),
          zipCode: zipCode.trim(),
        },
      });
      clearCart();
      setAddress('');
      setCity('');
      setZipCode('');
      toast.success(`Order ${res.orderNumber} placed successfully!`);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 32 }}>
      {onBack && (
        <Pressable style={styles.backBtn} onPress={onBack}>
          <Icon name="arrow-back" size={18} color={COLORS.white} />
          <Text style={styles.backText}>Back</Text>
        </Pressable>
      )}
      <Text style={styles.heading}>Shopping Cart & Checkout</Text>

      {items.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>Your cart is empty. Add equipment from Services.</Text>
        </View>
      ) : (
        <>
          {items.map((item) => (
            <View key={item.service.id} style={styles.itemCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemTitle}>{item.service.title}</Text>
                <Text style={styles.itemPrice}>₹{item.service.price.toLocaleString()}</Text>
              </View>
              <View style={styles.qtyRow}>
                <Pressable
                  style={styles.qtyBtn}
                  onPress={() => updateQuantity(item.service.id, item.quantity - 1)}
                >
                  <Text style={styles.qtyBtnText}>-</Text>
                </Pressable>
                <Text style={styles.qtyVal}>{item.quantity}</Text>
                <Pressable
                  style={styles.qtyBtn}
                  onPress={() => updateQuantity(item.service.id, item.quantity + 1)}
                >
                  <Text style={styles.qtyBtnText}>+</Text>
                </Pressable>
                <Pressable onPress={() => removeFromCart(item.service.id)}>
                  <Text style={styles.removeText}>Remove</Text>
                </Pressable>
              </View>
            </View>
          ))}

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>₹{totalPrice.toLocaleString()}</Text>
          </View>

          <Text style={styles.sectionTitle}>Shipping Details</Text>
          <TextInput
            style={styles.input}
            placeholder="Street Address"
            placeholderTextColor={COLORS.muted}
            value={address}
            onChangeText={setAddress}
          />
          <TextInput
            style={styles.input}
            placeholder="City"
            placeholderTextColor={COLORS.muted}
            value={city}
            onChangeText={setCity}
          />
          <TextInput
            style={styles.input}
            placeholder="ZIP / PIN Code"
            placeholderTextColor={COLORS.muted}
            value={zipCode}
            onChangeText={setZipCode}
          />

          <Pressable style={styles.payBtn} onPress={handleCheckout} disabled={loading}>
            <Text style={styles.payBtnText}>
              {loading ? 'Processing...' : `Pay ₹${totalPrice.toLocaleString()} & Place Order`}
            </Text>
          </Pressable>
        </>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  backText: { color: COLORS.white, fontWeight: '600', fontSize: 14 },
  heading: { color: COLORS.white, fontSize: 22, fontWeight: '800', marginBottom: 16 },
  emptyBox: {
    backgroundColor: COLORS.surface,
    padding: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyText: { color: COLORS.muted, textAlign: 'center' },
  itemCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
  },
  itemTitle: { color: COLORS.white, fontWeight: '700', fontSize: 15 },
  itemPrice: { color: COLORS.accent, fontWeight: '700', marginTop: 4 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
  qtyBtn: {
    width: 30,
    height: 30,
    borderRadius: 6,
    backgroundColor: COLORS.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 16 },
  qtyVal: { color: COLORS.white, fontWeight: '700' },
  removeText: { color: COLORS.danger, marginLeft: 10, fontSize: 12 },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
    marginVertical: 12,
  },
  totalLabel: { color: COLORS.white, fontSize: 17, fontWeight: '700' },
  totalValue: { color: COLORS.accent, fontSize: 18, fontWeight: '800' },
  sectionTitle: { color: COLORS.white, fontSize: 16, fontWeight: '700', marginBottom: 10 },
  input: {
    backgroundColor: COLORS.surface,
    color: COLORS.white,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
  },
  payBtn: {
    backgroundColor: COLORS.accent,
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 6,
  },
  payBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 15 },
});
