import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { TrainerDTO } from '@vgym/shared';
import { mobileApi, MobileBookingDTO } from '../api/client';
import { Icon } from '../components/Icon';
import { useToast } from '../components/ToastProvider';
import { COLORS } from '../theme';

interface Props {
  onBack?: () => void;
}

export const BookingsScreen: React.FC<Props> = ({ onBack }) => {
  const toast = useToast();
  const [trainers, setTrainers] = useState<TrainerDTO[]>([]);
  const [bookings, setBookings] = useState<MobileBookingDTO[]>([]);
  const [selectedTrainer, setSelectedTrainer] = useState<TrainerDTO | null>(null);
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [sessionType, setSessionType] = useState('Strength Training');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [tr, bk] = await Promise.all([
        mobileApi.getTrainers(),
        mobileApi.getMyBookings(),
      ]);
      setTrainers(tr);
      setBookings(bk);
      if (!selectedTrainer && tr.length > 0) {
        setSelectedTrainer(tr[0]);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenForDay = (day: number) => {
    setSelectedDay(day);
    setIsModalOpen(true);
  };

  const handleBook = async () => {
    if (!selectedTrainer) return;
    setSubmitting(true);
    try {
      const start = new Date();
      start.setDate(start.getDate() + selectedDay);
      start.setHours(9, 0, 0, 0);
      const end = new Date(start.getTime() + 60 * 60 * 1000);

      const created = await mobileApi.createBooking({
        trainerId: selectedTrainer.id,
        sessionType,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        notes: notes.trim() || undefined,
      });

      setBookings((prev) => [created, ...prev]);
      setNotes('');
      setIsModalOpen(false);
      toast.success(`Session with ${created.trainerName} booked!`);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (id: string) => {
    try {
      await mobileApi.cancelBooking(id);
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: 'CANCELLED' } : b))
      );
      toast.success('Booking cancelled');
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={COLORS.accent} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 32 }}>
      {onBack && (
        <Pressable style={styles.backBtn} onPress={onBack}>
          <Icon name="arrow-back" size={16} color={COLORS.white} />
          <Text style={styles.backText}>Back</Text>
        </Pressable>
      )}

      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.heading}>Training Session Calendar</Text>
          <Text style={styles.sub}>Schedule and manage your personal training sessions</Text>
        </View>
        <Pressable style={styles.newBtn} onPress={() => handleOpenForDay(1)}>
          <Icon name="add" size={16} color={COLORS.white} />
          <Text style={styles.newBtnText}>Schedule</Text>
        </Pressable>
      </View>

      {/* INTERACTIVE 35-DAY CALENDAR */}
      <View style={styles.calendarBox}>
        <Icon name="calendar" size={30} color={COLORS.accent} />
        <Text style={styles.calTitle}>Interactive Calendar</Text>
        <Text style={styles.calSub}>Tap any date to schedule a new training session</Text>

        <View style={styles.calGrid}>
          {Array.from({ length: 35 }, (_, i) => {
            const day = i + 1;
            const active = selectedDay === day && isModalOpen;
            return (
              <Pressable
                key={day}
                style={[styles.calDay, active && styles.calDayActive]}
                onPress={() => handleOpenForDay(day)}
              >
                <Text style={styles.calDayText}>{day}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* AVAILABLE TRAINERS */}
      <Text style={styles.sectionTitle}>Available Trainers</Text>
      {trainers.map((t) => (
        <Pressable
          key={t.id}
          style={styles.trainerCard}
          onPress={() => {
            setSelectedTrainer(t);
            setIsModalOpen(true);
          }}
        >
          <View style={{ flex: 1 }}>
            <Text style={styles.trainerName}>{t.name}</Text>
            <Text style={styles.trainerSpec}>{t.specialty}</Text>
            <Text style={styles.trainerMeta}>
              {t.experienceYears} years experience • {t.rating} ★
            </Text>
          </View>
          <Text style={styles.rate}>${t.hourlyRate}/hr</Text>
        </Pressable>
      ))}

      {/* YOUR SESSIONS */}
      <Text style={styles.sectionTitle}>Your Sessions ({bookings.length})</Text>
      {bookings.map((b) => (
        <View key={b.id} style={styles.bookingCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.bookingTitle}>{b.sessionType} — {b.trainerName}</Text>
            <Text style={styles.bookingTime}>{new Date(b.startTime).toLocaleString()}</Text>
            <Text style={styles.bookingStatus}>{b.status}</Text>
          </View>
          {b.status === 'PENDING' && (
            <Pressable style={styles.cancelBtn} onPress={() => handleCancel(b.id)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          )}
        </View>
      ))}

      {/* SCHEDULE SESSION MODAL */}
      <Modal
        visible={isModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setIsModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Schedule Session (Day +{selectedDay})</Text>

            <Text style={styles.modalLabel}>Select Trainer</Text>
            <View style={styles.chips}>
              {trainers.map((t) => (
                <Pressable
                  key={t.id}
                  style={[styles.chip, selectedTrainer?.id === t.id && styles.chipActive]}
                  onPress={() => setSelectedTrainer(t)}
                >
                  <Text style={styles.chipText}>{t.name}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.modalLabel}>Session Type</Text>
            <View style={styles.chips}>
              {['Strength Training', 'Cardio & HIIT', 'Yoga & Flexibility'].map((type) => (
                <Pressable
                  key={type}
                  style={[styles.chip, sessionType === type && styles.chipActive]}
                  onPress={() => setSessionType(type)}
                >
                  <Text style={styles.chipText}>{type}</Text>
                </Pressable>
              ))}
            </View>

            <TextInput
              style={styles.input}
              placeholder="Notes for trainer (optional)"
              placeholderTextColor={COLORS.muted}
              value={notes}
              onChangeText={setNotes}
            />

            <View style={styles.modalActions}>
              <Pressable style={styles.bookBtn} onPress={handleBook} disabled={submitting}>
                <Text style={styles.bookBtnText}>
                  {submitting ? 'Scheduling...' : 'Confirm Booking'}
                </Text>
              </Pressable>
              <Pressable style={styles.closeBtn} onPress={() => setIsModalOpen(false)}>
                <Text style={styles.closeBtnText}>Cancel</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  center: { flex: 1, backgroundColor: COLORS.bg, justifyContent: 'center', alignItems: 'center' },
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  backBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 12,
  },
  backText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  heading: { color: COLORS.white, fontSize: 20, fontWeight: '800' },
  sub: { color: COLORS.muted, fontSize: 12, marginTop: 2 },
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 20,
  },
  newBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 12 },
  calendarBox: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    marginBottom: 18,
  },
  calTitle: { color: COLORS.white, fontSize: 17, fontWeight: '800', marginTop: 8 },
  calSub: { color: COLORS.muted, fontSize: 12, marginBottom: 14, textAlign: 'center' },
  calGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' },
  calDay: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#252730',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  calDayActive: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  calDayText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
  sectionTitle: { color: COLORS.white, fontSize: 16, fontWeight: '700', marginTop: 8, marginBottom: 10 },
  trainerCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  trainerName: { color: COLORS.white, fontWeight: '700', fontSize: 15 },
  trainerSpec: { color: COLORS.accent, fontSize: 12, fontWeight: '600', marginTop: 1 },
  trainerMeta: { color: COLORS.muted, fontSize: 12, marginTop: 2 },
  rate: { color: COLORS.success, fontWeight: '800', fontSize: 14 },
  bookingCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  bookingTitle: { color: COLORS.white, fontWeight: '700', fontSize: 14 },
  bookingTime: { color: COLORS.muted, fontSize: 12, marginVertical: 2 },
  bookingStatus: { color: COLORS.accent, fontWeight: '700', fontSize: 12 },
  cancelBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6, borderWidth: 1, borderColor: COLORS.danger },
  cancelText: { color: COLORS.danger, fontWeight: '600', fontSize: 12 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', padding: 18 },
  modalCard: { backgroundColor: '#121318', borderRadius: 16, padding: 20, borderWidth: 1, borderColor: COLORS.border },
  modalTitle: { color: COLORS.white, fontSize: 18, fontWeight: '800', marginBottom: 12 },
  modalLabel: { color: COLORS.muted, fontSize: 12, fontWeight: '600', marginBottom: 6, marginTop: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  chipText: { color: COLORS.white, fontSize: 12, fontWeight: '600' },
  input: {
    backgroundColor: COLORS.surfaceElevated,
    color: COLORS.white,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginVertical: 10,
  },
  modalActions: { flexDirection: 'row', gap: 10, marginTop: 6 },
  bookBtn: { flex: 1, backgroundColor: COLORS.accent, padding: 13, borderRadius: 10, alignItems: 'center' },
  bookBtnText: { color: COLORS.white, fontWeight: '700' },
  closeBtn: { paddingHorizontal: 18, padding: 13, borderRadius: 10, borderWidth: 1, borderColor: COLORS.border },
  closeBtnText: { color: COLORS.white, fontWeight: '600' },
});
