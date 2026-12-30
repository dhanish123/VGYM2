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
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.cartHeader}>
        <View style={styles.headerContent}>
          <Icon name="cart" size={24} color={COLORS.white} />
          <Text style={styles.cartTitle}>Shopping Cart</Text>
        </View>
        <View style={styles.headerMeta}>
          <Text style={styles.itemCount}>{items.length} items</Text>
          <Text style={styles.cartTotal}>Total: ₹{totalPrice.toLocaleString()}</Text>
        </View>
      </View>

      <ScrollView style={styles.scrollContent} contentContainerStyle={{ paddingBottom: 32 }}>
        {items.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Icon name="cart" size={64} color={COLORS.muted} />
            <Text style={styles.emptyTitle}>Your cart is empty</Text>
            <Text style={styles.emptyText}>Looks like you haven't added any items to your cart yet.</Text>
            {onBack && (
              <Pressable style={styles.startShoppingBtn} onPress={onBack}>
                <Text style={styles.startShoppingText}>Start Shopping</Text>
              </Pressable>
            )}
          </View>
        ) : (
          <>
            {/* Cart Items */}
            <View style={styles.itemsList}>
              {items.map((item) => (
                <View key={item.service.id} style={styles.itemCard}>
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemTitle}>{item.service.title}</Text>
                    <Text style={styles.itemCategory}>{item.service.category}</Text>
                    <Text style={styles.itemPrice}>₹{item.service.price.toLocaleString()}</Text>
                  </View>

                  <View style={styles.itemActions}>
                    <View style={styles.qtyControl}>
                      <Pressable
                        style={styles.qtyBtn}
                        onPress={() => updateQuantity(item.service.id, item.quantity - 1)}
                      >
                        <Text style={styles.qtyBtnText}>−</Text>
                      </Pressable>
                      <Text style={styles.qtyVal}>{item.quantity}</Text>
                      <Pressable
                        style={styles.qtyBtn}
                        onPress={() => updateQuantity(item.service.id, item.quantity + 1)}
                      >
                        <Text style={styles.qtyBtnText}>+</Text>
                      </Pressable>
                    </View>
                    <Pressable
                      style={styles.removeBtn}
                      onPress={() => removeFromCart(item.service.id)}
                    >
                      <Icon name="trash" size={16} color={COLORS.danger} />
                    </Pressable>
                  </View>
                </View>
              ))}
            </View>

            {/* Summary */}
            <View style={styles.summaryCard}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotal</Text>
                <Text style={styles.summaryValue}>₹{totalPrice.toLocaleString()}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Shipping</Text>
                <Text style={styles.summaryValue}>FREE</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryRow}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalValue}>₹{totalPrice.toLocaleString()}</Text>
              </View>
            </View>

            {/* Shipping Form */}
            <View style={styles.formSection}>
              <Text style={styles.formTitle}>Delivery Address</Text>
              <TextInput
                style={styles.input}
                placeholder="Street Address"
                placeholderTextColor={COLORS.muted}
                value={address}
                onChangeText={setAddress}
              />
              <View style={styles.formRow}>
                <TextInput
                  style={[styles.input, { flex: 2 }]}
                  placeholder="City"
                  placeholderTextColor={COLORS.muted}
                  value={city}
                  onChangeText={setCity}
                />
                <TextInput
                  style={[styles.input, { flex: 1, marginLeft: 10 }]}
                  placeholder="ZIP Code"
                  placeholderTextColor={COLORS.muted}
                  value={zipCode}
                  onChangeText={setZipCode}
                />
              </View>
            </View>

            {/* Checkout Button */}
            <Pressable 
              style={[styles.checkoutBtn, loading && styles.checkoutBtnDisabled]} 
              onPress={handleCheckout} 
              disabled={loading}
            >
              <Icon name="card" size={18} color={COLORS.white} />
              <Text style={styles.checkoutBtnText}>
                {loading ? 'Processing Order...' : 'Proceed to Payment'}
              </Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: COLORS.bg,
  },
  cartHeader: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cartTitle: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: '800',
  },
  headerMeta: {
    alignItems: 'flex-end',
  },
  itemCount: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
  },
  cartTotal: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '800',
    marginTop: 2,
  },
  scrollContent: {
    padding: 16,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '800',
    marginTop: 16,
  },
  emptyText: {
    color: COLORS.muted,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },
  startShoppingBtn: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 20,
  },
  startShoppingText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 14,
  },
  itemsList: {
    marginBottom: 20,
  },
  itemCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
  },
  itemInfo: {
    marginBottom: 12,
  },
  itemTitle: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 15,
  },
  itemCategory: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 2,
  },
  itemPrice: {
    color: COLORS.accent,
    fontWeight: '800',
    marginTop: 6,
    fontSize: 16,
  },
  itemActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  qtyControl: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.surfaceElevated,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 16,
  },
  qtyVal: {
    color: COLORS.white,
    fontWeight: '700',
    minWidth: 30,
    textAlign: 'center',
  },
  removeBtn: {
    padding: 8,
  },
  summaryCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 20,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  summaryLabel: {
    color: COLORS.muted,
    fontSize: 14,
    fontWeight: '600',
  },
  summaryValue: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 10,
  },
  totalLabel: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
  },
  totalValue: {
    color: COLORS.accent,
    fontSize: 16,
    fontWeight: '800',
  },
  formSection: {
    marginBottom: 20,
  },
  formTitle: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 12,
  },
  formRow: {
    flexDirection: 'row',
  },
  input: {
    backgroundColor: COLORS.surface,
    color: COLORS.white,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
    fontSize: 14,
  },
  checkoutBtn: {
    backgroundColor: COLORS.accent,
    paddingVertical: 14,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  checkoutBtnDisabled: {
    opacity: 0.6,
  },
  checkoutBtnText: {
    color: COLORS.white,
    fontWeight: '800',
    fontSize: 15,
  },
});
