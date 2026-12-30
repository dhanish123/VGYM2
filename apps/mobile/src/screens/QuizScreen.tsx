import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { GymServiceDTO } from '@vgym/shared';
import { mobileApi } from '../api/client';
import { Icon } from '../components/Icon';
import { COLORS } from '../theme';

const QUESTIONS = [
  {
    question: 'What is the recommended amount of water to drink during a workout?',
    options: ['8-12 ounces every 15-20 minutes', 'Only when you feel thirsty', '2 liters before starting', 'No water needed during workout'],
    answer: '8-12 ounces every 15-20 minutes',
    explanation: 'Sipping 8-12 ounces every 15-20 minutes maintains hydration without stomach discomfort.',
  },
  {
    question: 'How many days per week should beginners strength train?',
    options: ['1 day', '2-3 days', '7 days', '0 days'],
    answer: '2-3 days',
    explanation: '2-3 full-body sessions per week gives muscles 48 hours to recover and grow.',
  },
  {
    question: 'Which macronutrient primarily supports muscle repair?',
    options: ['Protein', 'Refined Sugar', 'Trans Fat', 'Sodium'],
    answer: 'Protein',
    explanation: 'Protein supplies essential amino acids required to rebuild muscle fibers after training.',
  },
  {
    question: 'What is recommended before heavy lifting?',
    options: ['Dynamic warm-up', 'Skipping hydration', 'No rest', 'Static stretching only'],
    answer: 'Dynamic warm-up',
    explanation: 'Dynamic warm-ups increase blood flow, joint mobility, and nervous system readiness.',
  },
  {
    question: 'What does HIIT stand for?',
    options: ['High Intensity Interval Training', 'Heavy Iron Indoor Training', 'High Impact Isometric Training', 'Heart Index Interval Test'],
    answer: 'High Intensity Interval Training',
    explanation: 'HIIT alternates short bursts of maximum effort with brief recovery periods.',
  },
  {
    question: 'How much sleep is ideal for athletic recovery?',
    options: ['4-5 hours', '7-9 hours', '12+ hours', '3 hours'],
    answer: '7-9 hours',
    explanation: '7-9 hours of quality sleep supports growth hormone release and muscle recovery.',
  },
  {
    question: 'Which exercise primarily targets the chest?',
    options: ['Bench Press', 'Barbell Curl', 'Leg Extension', 'Calf Raise'],
    answer: 'Bench Press',
    explanation: 'The bench press is a compound movement targeting the pectorals, anterior deltoids, and triceps.',
  },
  {
    question: 'What is progressive overload?',
    options: ['Gradually increasing training stress', 'Lifting the same weight forever', 'Skipping rest days', 'Training only cardio'],
    answer: 'Gradually increasing training stress',
    explanation: 'Increasing weight, reps, or volume over time forces continuous strength adaptation.',
  },
  {
    question: 'Which muscle group does a linear leg press mainly target?',
    options: ['Quadriceps & Glutes', 'Biceps', 'Forearms', 'Trapezius'],
    answer: 'Quadriceps & Glutes',
    explanation: 'The leg press drives lower-body strength across the quads, glutes, and hamstrings.',
  },
  {
    question: 'When is static stretching most effective?',
    options: ['After a workout', 'Before max deadlifts', 'Instead of sleep', 'Never'],
    answer: 'After a workout',
    explanation: 'Static stretching post-workout improves flexibility when muscles are warm.',
  },
];

interface Props {
  onBack: () => void;
  onSelectService: (service: GymServiceDTO) => void;
}

export const QuizScreen: React.FC<Props> = ({ onBack, onSelectService }) => {
  const [phase, setPhase] = useState<'start' | 'quiz' | 'result'>('start');
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [correct, setCorrect] = useState(0);
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [plan, setPlan] = useState<{
    summary: string;
    workoutPlan: string[];
    recommendedServices: GymServiceDTO[];
  } | null>(null);

  const currentQ = QUESTIONS[index];
  const currentScorePct = Math.round((correct / QUESTIONS.length) * 100);

  const handleSelectOption = (opt: string) => {
    if (selected) return;
    setSelected(opt);
    if (opt === currentQ.answer) {
      setCorrect((c) => c + 1);
    }
  };

  const handleNext = async () => {
    if (!selected) return;
    if (index + 1 < QUESTIONS.length) {
      setIndex((i) => i + 1);
      setSelected(null);
      return;
    }

    setPhase('result');
    setLoadingPlan(true);
    try {
      const res = await mobileApi.getAiQuizPlan(currentScorePct);
      setPlan(res);
    } catch {
      setPlan(null);
    } finally {
      setLoadingPlan(false);
    }
  };

  const reset = () => {
    setPhase('start');
    setIndex(0);
    setSelected(null);
    setCorrect(0);
    setPlan(null);
  };

  const getDiscount = (pct: number) => {
    if (pct >= 90) return '50% OFF Premium Membership';
    if (pct >= 75) return '30% OFF Any Plan';
    if (pct >= 60) return '15% OFF Starter Plan';
    return '10% OFF First Month';
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 32 }}>
      <Pressable onPress={onBack} style={styles.backBtn}>
        <Icon name="arrow-back" size={16} color={COLORS.white} />
        <Text style={styles.backText}>Back</Text>
      </Pressable>

      {phase === 'start' && (
        <View>
          <Text style={styles.heroTitle}>
            FITNESS <Text style={styles.accent}>KNOWLEDGE</Text> QUIZ
          </Text>
          <Text style={styles.heroSub}>
            Test your fitness knowledge and earn exclusive gym discounts!
          </Text>

          <View style={styles.infoCard}>
            <View style={styles.iconBox}>
              <Icon name="locate" size={26} color="#ff6b6b" />
            </View>
            <Text style={styles.infoTitle}>10 Questions</Text>
            <Text style={styles.infoDesc}>Test your fitness knowledge with our comprehensive quiz</Text>
          </View>

          <View style={styles.infoCard}>
            <View style={styles.iconBox}>
              <Icon name="stopwatch" size={26} color="#0dcaf0" />
            </View>
            <Text style={styles.infoTitle}>5-10 Minutes</Text>
            <Text style={styles.infoDesc}>Quick and engaging questions about fitness and health</Text>
          </View>

          <View style={styles.infoCard}>
            <View style={styles.iconBox}>
              <Icon name="trophy" size={26} color="#f0ad4e" />
            </View>
            <Text style={styles.infoTitle}>Win Discounts</Text>
            <Text style={styles.infoDesc}>Score high and unlock exclusive gym membership offers</Text>
          </View>

          <Text style={styles.tiersHeading}>Prize Tiers</Text>
          <View style={styles.tiersGrid}>
            {[
              { score: '90%+', prize: '50% OFF Premium' },
              { score: '75%+', prize: '30% OFF Any Plan' },
              { score: '60%+', prize: '15% OFF Starter' },
              { score: 'Any Score', prize: '10% OFF First Month' },
            ].map((t) => (
              <View key={t.score} style={styles.tierCard}>
                <Text style={styles.tierScore}>{t.score}</Text>
                <Text style={styles.tierPrize}>{t.prize}</Text>
              </View>
            ))}
          </View>

          <Pressable style={styles.startBtn} onPress={() => setPhase('quiz')}>
            <Icon name="rocket" size={18} color={COLORS.white} />
            <Text style={styles.startBtnText}>Start Quiz</Text>
          </Pressable>
        </View>
      )}

      {phase === 'quiz' && (
        <View style={styles.quizCard}>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${((index + 1) / QUESTIONS.length) * 100}%` },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            Question {index + 1} of {QUESTIONS.length}
          </Text>

          <Text style={styles.question}>{currentQ.question}</Text>

          {currentQ.options.map((opt, i) => {
            const isSelected = selected === opt;
            const isCorrect = opt === currentQ.answer;
            const showState = Boolean(selected);

            return (
              <Pressable
                key={opt}
                style={[
                  styles.option,
                  showState && isCorrect && styles.optionCorrect,
                  showState && isSelected && !isCorrect && styles.optionWrong,
                ]}
                onPress={() => handleSelectOption(opt)}
              >
                <View style={styles.optionLetter}>
                  <Text style={styles.optionLetterText}>{String.fromCharCode(65 + i)}</Text>
                </View>
                <Text style={styles.optionText}>{opt}</Text>
              </Pressable>
            );
          })}

          {selected && (
            <View style={styles.explanationBox}>
              <Text style={styles.explanationTitle}>Explanation</Text>
              <Text style={styles.explanationText}>{currentQ.explanation}</Text>
            </View>
          )}

          <Pressable
            style={[styles.nextBtn, !selected && { opacity: 0.5 }]}
            disabled={!selected}
            onPress={handleNext}
          >
            <Text style={styles.nextBtnText}>
              {index + 1 === QUESTIONS.length ? 'Finish Quiz' : 'Next Question →'}
            </Text>
          </Pressable>

          <View style={styles.scoreBar}>
            <Text style={styles.scoreLabel}>Current Score:</Text>
            <Text style={styles.scoreVal}>{currentScorePct}%</Text>
          </View>
        </View>
      )}

      {phase === 'result' && (
        <View style={styles.quizCard}>
          <Text style={styles.resultScore}>{currentScorePct}%</Text>
          <Text style={styles.resultBadge}>Unlocked: {getDiscount(currentScorePct)}</Text>

          {loadingPlan ? (
            <ActivityIndicator color={COLORS.accent} style={{ marginVertical: 18 }} />
          ) : plan ? (
            <View style={styles.aiBox}>
              <Text style={styles.aiTitle}>AI Personalized Fitness Plan</Text>
              <Text style={styles.summary}>{plan.summary}</Text>
              {plan.workoutPlan.map((item, i) => (
                <Text key={i} style={styles.bullet}>• {item}</Text>
              ))}
              {plan.recommendedServices.map((svc) => (
                <Pressable
                  key={svc.id}
                  style={styles.recBtn}
                  onPress={() => onSelectService(svc)}
                >
                  <Text style={styles.recText}>{svc.title} (₹{svc.price})</Text>
                </Pressable>
              ))}
            </View>
          ) : null}

          <Pressable style={styles.nextBtn} onPress={reset}>
            <Text style={styles.nextBtnText}>Try Again</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a1a', padding: 16 },
  backBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 18,
  },
  backText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
  heroTitle: { color: COLORS.white, fontSize: 24, fontWeight: '800', textAlign: 'center', marginBottom: 6 },
  accent: { color: COLORS.accent },
  heroSub: { color: '#d0d0d0', fontSize: 13, textAlign: 'center', marginBottom: 20 },
  infoCard: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconBox: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  infoTitle: { color: COLORS.white, fontSize: 16, fontWeight: '700', marginBottom: 4 },
  infoDesc: { color: COLORS.muted, fontSize: 12, textAlign: 'center' },
  tiersHeading: { color: COLORS.white, fontSize: 18, fontWeight: '700', textAlign: 'center', marginVertical: 14 },
  tiersGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', marginBottom: 18 },
  tierCard: {
    width: '48%',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
  },
  tierScore: { color: COLORS.accent, fontSize: 18, fontWeight: '800', marginBottom: 4 },
  tierPrize: { color: COLORS.white, fontSize: 12, fontWeight: '600', textAlign: 'center' },
  startBtn: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: COLORS.accent,
    paddingVertical: 15,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startBtnText: { color: COLORS.white, fontSize: 16, fontWeight: '800' },
  quizCard: {
    backgroundColor: '#242529',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  progressTrack: { height: 6, backgroundColor: '#3a3b40', borderRadius: 3, overflow: 'hidden', marginBottom: 8 },
  progressFill: { height: '100%', backgroundColor: COLORS.accent },
  progressText: { color: COLORS.muted, fontSize: 12, textAlign: 'center', marginBottom: 14 },
  question: { color: COLORS.white, fontSize: 17, fontWeight: '700', textAlign: 'center', marginBottom: 18 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#2d2e34',
    padding: 13,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    marginBottom: 10,
  },
  optionCorrect: { borderColor: COLORS.success, backgroundColor: 'rgba(40, 167, 69, 0.18)' },
  optionWrong: { borderColor: COLORS.accent, backgroundColor: 'rgba(230, 57, 70, 0.18)' },
  optionLetter: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionLetterText: { color: COLORS.white, fontWeight: '700', fontSize: 12 },
  optionText: { flex: 1, color: COLORS.white, fontSize: 13, fontWeight: '600' },
  explanationBox: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: 12,
    borderRadius: 10,
    marginTop: 6,
    marginBottom: 10,
  },
  explanationTitle: { color: COLORS.accent, fontWeight: '700', fontSize: 13, marginBottom: 4 },
  explanationText: { color: '#d8dee9', fontSize: 12 },
  nextBtn: {
    backgroundColor: COLORS.accent,
    paddingVertical: 13,
    borderRadius: 24,
    alignItems: 'center',
    marginTop: 8,
  },
  nextBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 14 },
  scoreBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  scoreLabel: { color: COLORS.muted, fontSize: 13, fontWeight: '600' },
  scoreVal: { color: COLORS.accent, fontSize: 14, fontWeight: '800' },
  resultScore: { color: COLORS.accent, fontSize: 36, fontWeight: '800', textAlign: 'center' },
  resultBadge: { color: COLORS.white, fontSize: 15, fontWeight: '700', textAlign: 'center', marginBottom: 16 },
  aiBox: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
  },
  aiTitle: { color: COLORS.white, fontSize: 16, fontWeight: '700', marginBottom: 6 },
  summary: { color: COLORS.muted, fontSize: 13, marginBottom: 8 },
  bullet: { color: COLORS.white, fontSize: 12, marginBottom: 4 },
  recBtn: {
    borderWidth: 1,
    borderColor: COLORS.accent,
    padding: 10,
    borderRadius: 8,
    marginTop: 8,
  },
  recText: { color: COLORS.accent, fontWeight: '700', textAlign: 'center', fontSize: 13 },
});
