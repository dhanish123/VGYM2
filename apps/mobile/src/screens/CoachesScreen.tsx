import React, { useEffect, useRef, useState } from 'react';
import {
  Image,
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { Icon } from '../components/Icon';
import { COLORS } from '../theme';

const bgBanner = require('../../assets/bg2.jpg');

interface CoachItem {
  id: number;
  name: string;
  date: string;
  fees: string;
  desc: string;
  specialization: string;
  experience: string;
  certification: string;
  image: number;
  audio: number;
}

const COACHES_DATA: CoachItem[] = [
  {
    id: 1,
    name: 'John Cena',
    date: 'Jan 20 2023',
    fees: 'Fees: 50k',
    desc: 'His name is JOHNCENA...............',
    specialization: 'Wrestling',
    experience: '10+ years',
    certification: 'Pro Wrestling',
    image: require('../../assets/img1.jpg'),
    audio: require('../../assets/John Cena.mp3'),
  },
  {
    id: 2,
    name: 'Reymysterio',
    date: 'Feb 20 2023',
    fees: 'Fees: 60k',
    desc: 'Rey mysterio......',
    specialization: 'Wrestling',
    experience: '10+ years',
    certification: 'Pro Wrestling',
    image: require('../../assets/img2.jpg'),
    audio: require('../../assets/Rey-Mysterio.mp3'),
  },
  {
    id: 3,
    name: 'Randy Ortan',
    date: 'Mar 20 2023',
    fees: 'Fees: 70k',
    desc: 'Randy Ortan.....',
    specialization: 'Wrestling',
    experience: '10+ years',
    certification: 'Pro Wrestling',
    image: require('../../assets/img3.jpg'),
    audio: require('../../assets/Randy Orton.mp3'),
  },
  {
    id: 4,
    name: 'UnderTaker',
    date: 'Apr 20 2023',
    fees: 'Fees: 80k',
    desc: 'UnderTaker......',
    specialization: 'Wrestling',
    experience: '10+ years',
    certification: 'Pro Wrestling',
    image: require('../../assets/img4.jpg'),
    audio: require('../../assets/Undertaker.mp3'),
  },
  {
    id: 5,
    name: 'HHH',
    date: 'May 20 2023',
    fees: 'Fees: 100k',
    desc: 'Triple H....',
    specialization: 'Wrestling',
    experience: '10+ years',
    certification: 'Pro Wrestling',
    image: require('../../assets/img5.jpg'),
    audio: require('../../assets/HHH.mp3'),
  },
];

interface Props {
  onBack: () => void;
  onBookTrainer: () => void;
}

export const CoachesScreen: React.FC<Props> = ({ onBack, onBookTrainer }) => {
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [playingId, setPlayingId] = useState<number | null>(null);
  const playerRef = useRef<AudioPlayer | null>(null);

  const stopAudio = () => {
    if (playerRef.current) {
      try {
        playerRef.current.pause();
        playerRef.current.remove();
      } catch {
        // ignore cleanup errors
      }
      playerRef.current = null;
    }
    setPlayingId(null);
  };

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  const handleToggleDetails = async (coach: CoachItem) => {
    if (expandedId === coach.id) {
      setExpandedId(null);
      stopAudio();
      return;
    }

    setExpandedId(coach.id);
    stopAudio();

    try {
      await setAudioModeAsync({ playsInSilentMode: true });
      const player = createAudioPlayer(coach.audio);
      playerRef.current = player;
      player.play();
      setPlayingId(coach.id);
    } catch {
      setPlayingId(null);
    }
  };

  return (
    <ImageBackground source={bgBanner} style={styles.bg} resizeMode="cover">
      <View style={styles.overlay} />
      <ScrollView contentContainerStyle={styles.container}>
        <Pressable
          style={styles.backBtn}
          onPress={() => {
            stopAudio();
            onBack();
          }}
        >
          <Icon name="arrow-back" size={16} color={COLORS.white} />
          <Text style={styles.backText}>Back</Text>
        </Pressable>

        <Text style={styles.heading}>
          <Text style={styles.headingAccent}>MEET OUR </Text>COACHES
        </Text>
        <Text style={styles.sub}>Meet our experienced fitness professionals</Text>

        {COACHES_DATA.map((coach) => {
          const isExpanded = expandedId === coach.id;
          const isPlaying = playingId === coach.id;

          return (
            <View key={coach.id} style={styles.card}>
              <View style={styles.avatarRing}>
                <Image source={coach.image} style={styles.avatarImg} resizeMode="cover" />
              </View>
              <Text style={styles.name}>{coach.name}</Text>
              <Text style={styles.desc}>{coach.desc}</Text>
              <Text style={styles.meta}>{coach.date}</Text>
              <Text style={styles.fees}>{coach.fees}</Text>

              <View style={styles.btnRow}>
                <Pressable
                  style={styles.detailsBtn}
                  onPress={() => handleToggleDetails(coach)}
                >
                  <Text style={styles.detailsBtnText}>
                    {isExpanded ? 'Hide Details' : 'Show Details'}
                  </Text>
                </Pressable>

                {isExpanded && isPlaying && (
                  <Pressable style={styles.stopBtn} onPress={stopAudio}>
                    <Icon name="volume-mute" size={15} color={COLORS.white} />
                    <Text style={styles.stopBtnText}>Stop Audio</Text>
                  </Pressable>
                )}
              </View>

              {isExpanded && (
                <View style={styles.expandedBox}>
                  <Text style={styles.detailLine}>Specialization: {coach.specialization}</Text>
                  <Text style={styles.detailLine}>Experience: {coach.experience}</Text>
                  <Text style={styles.detailLine}>Certification: {coach.certification}</Text>
                  <Pressable
                    style={styles.bookBtn}
                    onPress={() => {
                      stopAudio();
                      onBookTrainer();
                    }}
                  >
                    <Icon name="calendar" size={15} color={COLORS.white} />
                    <Text style={styles.bookBtnText}>Book Session</Text>
                  </Pressable>
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: '#000' },
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(6, 8, 12, 0.78)',
  },
  container: { padding: 16, paddingBottom: 32 },
  backBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 14,
  },
  backText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
  heading: {
    color: COLORS.white,
    fontSize: 26,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  headingAccent: { color: COLORS.accent },
  sub: { color: '#d8dee9', fontSize: 13, textAlign: 'center', marginBottom: 22 },
  card: {
    backgroundColor: 'rgba(12, 14, 20, 0.86)',
    borderRadius: 16,
    padding: 22,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarRing: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 3,
    borderColor: COLORS.accent,
    overflow: 'hidden',
    marginBottom: 14,
    backgroundColor: '#fff',
  },
  avatarImg: { width: '100%', height: '100%' },
  name: { color: COLORS.white, fontSize: 19, fontWeight: '800', marginBottom: 4 },
  desc: { color: '#d0d6e0', fontSize: 13, textAlign: 'center', marginBottom: 4 },
  meta: { color: COLORS.muted, fontSize: 12, marginBottom: 2 },
  fees: { color: COLORS.white, fontSize: 13, fontWeight: '700', marginBottom: 14 },
  btnRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  detailsBtn: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  detailsBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
  stopBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#2d313c',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  stopBtnText: { color: COLORS.white, fontWeight: '600', fontSize: 13 },
  expandedBox: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    width: '100%',
    alignItems: 'center',
    gap: 4,
  },
  detailLine: { color: '#e2e8f0', fontSize: 13 },
  bookBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#28a745',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 8,
    marginTop: 10,
  },
  bookBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
});
