import React, { useEffect, useState } from 'react';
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
import {
  mobileApi,
  MobileAdminSummary,
  MobileBookingDTO,
  MobileOrderDTO,
} from '../api/client';
import { Icon } from '../components/Icon';
import { useToast } from '../components/ToastProvider';
import { COLORS } from '../theme';

interface Props {
  user: UserDTO;
  onUserUpdated: (user: UserDTO) => void;
  onLogout: () => void;
  onBack?: () => void;
}

export const AccountScreen: React.FC<Props> = ({ user, onUserUpdated, onLogout, onBack }) => {
  const toast = useToast();
  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setLastName] = useState(user.lastName);
  const [phone, setPhone] = useState(user.phone || '');
  const [bookings, setBookings] = useState<MobileBookingDTO[]>([]);
  const [orders, setOrders] = useState<MobileOrderDTO[]>([]);
  const [adminSummary, setAdminSummary] = useState<MobileAdminSummary | null>(null);

  useEffect(() => {
    mobileApi.getMyBookings().then(setBookings).catch(() => {});
    mobileApi.getMyOrders().then(setOrders).catch(() => {});
    if (user.role === 'ADMIN') {
      mobileApi.getAdminSummary().then(setAdminSummary).catch(() => {});
    }
  }, [user.role]);

  const handleSave = async () => {
    try {
      const updated = await mobileApi.updateMe({ firstName, lastName, phone });
      onUserUpdated(updated);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const handleLogout = async () => {
    await mobileApi.logout();
    toast.success('Logged out successfully!');
    onLogout();
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 32 }}>
      {onBack && (
        <Pressable style={styles.backBtn} onPress={onBack}>
          <Icon name="arrow-back" size={18} color={COLORS.white} />
          <Text style={styles.backText}>Back</Text>
        </Pressable>
      )}
      <View style={styles.header}>
        <View>
          <Text style={styles.heading}>My Account</Text>
          <Text style={styles.role}>{user.role} • {user.email}</Text>
        </View>
        <Pressable style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </Pressable>
      </View>

      {adminSummary && (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Admin Analytics</Text>
          <Text style={styles.statText}>Users: {adminSummary.totalUsers}</Text>
          <Text style={styles.statText}>
            Services: {adminSummary.activeServices} • Trainers: {adminSummary.activeTrainers}
          </Text>
          <Text style={styles.statText}>
            Bookings: {adminSummary.totalBookings} (Pending: {adminSummary.pendingBookings})
          </Text>
          <Text style={styles.statText}>
            Paid Revenue: ₹{adminSummary.totalRevenue.toLocaleString()}
          </Text>
        </View>
      )}

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Profile</Text>
        <TextInput
          style={styles.input}
          value={firstName}
          onChangeText={setFirstName}
          placeholder="First Name"
          placeholderTextColor={COLORS.muted}
        />
        <TextInput
          style={styles.input}
          value={lastName}
          onChangeText={setLastName}
          placeholder="Last Name"
          placeholderTextColor={COLORS.muted}
        />
        <TextInput
          style={styles.input}
          value={phone}
          onChangeText={setPhone}
          placeholder="Phone"
          placeholderTextColor={COLORS.muted}
        />
        <Pressable style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveText}>Save Changes</Text>
        </Pressable>
      </View>

      <Text style={styles.sectionTitle}>My Orders ({orders.length})</Text>
      {orders.map((o) => (
        <View key={o.id} style={styles.card}>
          <Text style={styles.itemTitle}>{o.orderNumber} — {o.status}</Text>
          <Text style={styles.statText}>₹{o.totalAmount.toLocaleString()}</Text>
        </View>
      ))}

      <Text style={styles.sectionTitle}>My Bookings ({bookings.length})</Text>
      {bookings.map((b) => (
        <View key={b.id} style={styles.card}>
          <Text style={styles.itemTitle}>{b.sessionType} ({b.trainerName})</Text>
          <Text style={styles.statText}>{b.status} • {new Date(b.startTime).toLocaleString()}</Text>
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  backText: { color: COLORS.white, fontWeight: '600', fontSize: 14 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  heading: { color: COLORS.white, fontSize: 22, fontWeight: '800' },
  role: { color: COLORS.accent, fontSize: 12, fontWeight: '700' },
  logoutBtn: { borderWidth: 1, borderColor: COLORS.accent, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  logoutText: { color: COLORS.accent, fontWeight: '700' },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
  },
  sectionTitle: { color: COLORS.white, fontSize: 16, fontWeight: '700', marginBottom: 10 },
  statText: { color: COLORS.muted, fontSize: 13, marginBottom: 4 },
  itemTitle: { color: COLORS.white, fontWeight: '700', fontSize: 14 },
  input: {
    backgroundColor: COLORS.surfaceElevated,
    color: COLORS.white,
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
  },
  saveBtn: { backgroundColor: COLORS.accent, padding: 13, borderRadius: 8, alignItems: 'center' },
  saveText: { color: COLORS.white, fontWeight: '700' },
});
