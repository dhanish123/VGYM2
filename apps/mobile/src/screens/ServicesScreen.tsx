import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { GymServiceDTO } from '@vgym/shared';
import { mobileApi } from '../api/client';
import { Icon } from '../components/Icon';
import { COLORS } from '../theme';

interface Props {
  onSelectService: (service: GymServiceDTO) => void;
  onBack?: () => void;
}

export const ServicesScreen: React.FC<Props> = ({ onSelectService, onBack }) => {
  const [services, setServices] = useState<GymServiceDTO[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const loadServices = async (query?: string) => {
    setLoading(true);
    try {
      const data = await mobileApi.getServices(query);
      setServices(data);
    } catch {
      setServices([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  const filtered = services.filter((s) =>
    s.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View style={styles.container}>
      {onBack && (
        <Pressable style={styles.backBtn} onPress={onBack}>
          <Icon name="arrow-back" size={18} color={COLORS.white} />
          <Text style={styles.backText}>Back</Text>
        </Pressable>
      )}
      <Text style={styles.heading}>Our Services & Equipment</Text>
      <TextInput
        style={styles.searchInput}
        placeholder="Search equipment or services..."
        placeholderTextColor={COLORS.muted}
        value={search}
        onChangeText={setSearch}
      />

      {loading ? (
        <ActivityIndicator color={COLORS.accent} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 24 }}
          renderItem={({ item }) => (
            <Pressable style={styles.card} onPress={() => onSelectService(item)}>
              {item.imageUrl ? (
                <Image source={{ uri: item.imageUrl }} style={styles.thumb} />
              ) : null}
              <View style={styles.cardBody}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardMeta}>
                  {item.category} • ₹{item.price.toLocaleString()}
                </Text>
                <Text style={styles.cardDesc} numberOfLines={2}>
                  {item.description}
                </Text>
                <Text style={styles.viewBtn}>View Details →</Text>
              </View>
            </Pressable>
          )}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, padding: 16 },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  backText: { color: COLORS.white, fontWeight: '600', fontSize: 14 },
  heading: { color: COLORS.white, fontSize: 22, fontWeight: '800', marginBottom: 12 },
  searchInput: {
    backgroundColor: COLORS.surface,
    color: COLORS.white,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  thumb: { width: 105, height: 115, backgroundColor: '#1f222c' },
  cardBody: { flex: 1, padding: 12, justifyContent: 'space-between' },
  cardTitle: { color: COLORS.white, fontSize: 15, fontWeight: '700' },
  cardMeta: { color: COLORS.accent, fontSize: 13, fontWeight: '700', marginVertical: 3 },
  cardDesc: { color: COLORS.muted, fontSize: 12 },
  viewBtn: { color: COLORS.white, fontSize: 12, fontWeight: '700', marginTop: 6 },
});
