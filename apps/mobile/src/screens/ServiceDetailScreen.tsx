import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Icon } from '../components/Icon';
import { GymServiceDTO } from '@vgym/shared';
import { mobileApi, MobileReviewDTO } from '../api/client';
import { useCart } from '../store/CartContext';
import { useToast } from '../components/ToastProvider';
import { COLORS } from '../theme';

interface Props {
  service: GymServiceDTO;
  onBack: () => void;
  onBookNow: () => void;
}

export const ServiceDetailScreen: React.FC<Props> = ({
  service,
  onBack,
  onBookNow,
}) => {
  const { addToCart } = useCart();
  const toast = useToast();
  const [reviews, setReviews] = useState<MobileReviewDTO[]>([]);
  const [comment, setComment] = useState('');
  const [rating, setRating] = useState(5);

  useEffect(() => {
    mobileApi.getServiceReviews(service.id).then(setReviews).catch(() => {});
  }, [service.id]);

  const handleAddToCart = () => {
    addToCart(service);
    toast.success(`${service.title} added to cart!`);
  };

  const handleSubmitReview = async () => {
    if (!comment.trim()) return;
    try {
      const created = await mobileApi.createReview(service.id, rating, comment.trim());
      setReviews((prev) => [created, ...prev]);
      setComment('');
      toast.success('Review submitted!');
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 32 }}>
      <Pressable style={styles.backBtn} onPress={onBack}>
        <Icon name="arrow-back" size={18} color={COLORS.white} />
        <Text style={styles.backText}>Back to Services</Text>
      </Pressable>

      {service.imageUrl ? (
        <Image source={{ uri: service.imageUrl }} style={styles.heroImage} />
      ) : null}

      <Text style={styles.title}>{service.title}</Text>
      <Text style={styles.price}>₹{service.price.toLocaleString()} • {service.category}</Text>
      <Text style={styles.desc}>{service.description}</Text>

      <View style={styles.actions}>
        <Pressable style={styles.cartBtn} onPress={handleAddToCart}>
          <Icon name="cart" size={18} color={COLORS.white} />
          <Text style={styles.btnText}>Add to Cart</Text>
        </Pressable>
        <Pressable style={styles.bookBtn} onPress={onBookNow}>
          <Icon name="calendar" size={18} color={COLORS.white} />
          <Text style={styles.btnText}>Book Now</Text>
        </Pressable>
      </View>

      <Text style={styles.sectionTitle}>Product Reviews ({reviews.length})</Text>
      <View style={styles.ratingRow}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Pressable key={star} onPress={() => setRating(star)}>
            <Icon
              name={star <= rating ? 'star' : 'star-outline'}
              size={24}
              color={COLORS.accent}
            />
          </Pressable>
        ))}
      </View>

      <TextInput
        style={styles.input}
        placeholder="Write your review..."
        placeholderTextColor={COLORS.muted}
        value={comment}
        onChangeText={setComment}
        multiline
      />
      <Pressable style={styles.reviewBtn} onPress={handleSubmitReview}>
        <Text style={styles.btnText}>Submit Review</Text>
      </Pressable>

      {reviews.map((r) => (
        <View key={r.id} style={styles.reviewCard}>
          <Text style={styles.reviewAuthor}>
            {r.authorName} • {r.rating}/5
          </Text>
          <Text style={styles.reviewText}>{r.comment}</Text>
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  backText: { color: COLORS.white, fontWeight: '600' },
  heroImage: { width: '100%', height: 220, borderRadius: 14, marginBottom: 16, backgroundColor: '#fff' },
  title: { color: COLORS.white, fontSize: 22, fontWeight: '800' },
  price: { color: COLORS.accent, fontSize: 18, fontWeight: '700', marginVertical: 6 },
  desc: { color: COLORS.muted, fontSize: 14, lineHeight: 20, marginBottom: 18 },
  actions: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  cartBtn: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    backgroundColor: COLORS.accent,
    padding: 14,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bookBtn: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    backgroundColor: COLORS.success,
    padding: 14,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnText: { color: COLORS.white, fontWeight: '700' },
  sectionTitle: { color: COLORS.white, fontSize: 18, fontWeight: '700', marginBottom: 10 },
  ratingRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  input: {
    backgroundColor: COLORS.surface,
    color: COLORS.white,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    minHeight: 72,
    marginBottom: 10,
  },
  reviewBtn: {
    backgroundColor: COLORS.accent,
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 16,
  },
  reviewCard: {
    backgroundColor: COLORS.surface,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 8,
  },
  reviewAuthor: { color: COLORS.accent, fontWeight: '700', fontSize: 13, marginBottom: 4 },
  reviewText: { color: COLORS.white, fontSize: 14 },
});
