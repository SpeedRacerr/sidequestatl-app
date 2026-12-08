import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useQuests, type Quest } from '@/lib/quests';
import { colors } from '@/lib/theme';
import { expiresLabel } from '@/lib/week';

function isFunStep(step: string) {
  return step.includes('💃');
}

function SectionLabel({ children }: { children: string }) {
  return <Text style={styles.sectionLabel}>{children}</Text>;
}

function Details({ quest }: { quest: Quest }) {
  const router = useRouter();
  const community = quest.category === 'community';
  const accent = community ? colors.purple600 : colors.green600;

  return (
    <>
      <View style={styles.banner}>
        <View style={styles.bannerIcon}>
          <Text style={styles.bannerEmoji}>{quest.rewardIcon}</Text>
        </View>
        <View style={styles.flex}>
          <Text style={styles.bannerEyebrow}>Reward</Text>
          <Text style={styles.bannerMain}>{quest.reward}</Text>
          {quest.rewardNote ? <Text style={styles.bannerNote}>{quest.rewardNote}</Text> : null}
        </View>
      </View>

      {quest.checklist.length > 0 ? (
        <>
          <SectionLabel>{quest.checklistTitle || 'What to Bring'}</SectionLabel>
          <View style={styles.card}>
            {quest.checklist.map((item, i) => (
              <View key={i} style={[styles.checkRow, i > 0 && styles.gapTop]}>
                <View style={styles.checkIcon}>
                  <Text style={styles.checkEmoji}>{item.icon}</Text>
                </View>
                <Text style={styles.checkText}>{item.text}</Text>
              </View>
            ))}
          </View>
        </>
      ) : null}

      {quest.steps.length > 0 ? (
        <>
          <SectionLabel>To Complete This Quest</SectionLabel>
          <View style={styles.card}>
            {quest.steps.map((step, i) => {
              const fun = isFunStep(step);
              return (
                <View key={i} style={[styles.stepRow, i > 0 && styles.gapTop]}>
                  <View style={[styles.stepNum, fun && styles.stepNumFun]}>
                    <Text style={[styles.stepNumText, fun && styles.stepNumTextFun]}>{i + 1}</Text>
                  </View>
                  <Text style={styles.stepText}>{step}</Text>
                </View>
              );
            })}
          </View>
        </>
      ) : null}

      {community ? (
        <Pressable style={[styles.cta, { backgroundColor: accent }]} onPress={() => router.navigate('/scanner')}>
          <Text style={styles.ctaText}>📷 Scan QR Code</Text>
        </Pressable>
      ) : null}

      {quest.locations.length > 0 ? (
        <>
          <SectionLabel>Participating Locations</SectionLabel>
          {quest.locations.map((loc, i) => (
            <View key={i} style={styles.location}>
              <View style={styles.locationIcon}>
                <Text style={styles.locationEmoji}>📍</Text>
              </View>
              <View style={styles.flex}>
                <Text style={styles.locationName}>{loc.name}</Text>
                <Text style={styles.locationAddress}>{loc.address}</Text>
              </View>
            </View>
          ))}
          {quest.locationsNote ? <Text style={styles.locationsNote}>{quest.locationsNote}</Text> : null}
        </>
      ) : null}
    </>
  );
}

export default function QuestDetail() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { quests, loading, error } = useQuests();
  const quest = quests.find((q) => q.id === id);

  const heroColor = quest?.category === 'personal' ? colors.green600 : colors.purple900;
  const eyebrow = quest ? `${quest.category === 'personal' ? 'Personal' : 'Community'} Quest · Details` : 'Quest Details';

  return (
    <View style={styles.screen}>
      <View style={[styles.hero, { paddingTop: insets.top + 8, backgroundColor: heroColor }]}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={styles.back}>
          <Text style={styles.backText}>‹ Quests</Text>
        </Pressable>
        <Text style={styles.eyebrow}>{eyebrow}</Text>
        <View style={styles.titleRow}>
          <Text style={styles.heroTitle}>{quest?.title ?? ''}</Text>
          {quest ? (
            <View style={styles.pill}>
              <Text style={styles.pillText}>{expiresLabel()}</Text>
            </View>
          ) : null}
        </View>
      </View>

      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + 24 }]}>
        {loading ? <ActivityIndicator color={colors.purple600} style={styles.spinner} /> : null}
        {!loading && !quest ? (
          <View style={styles.card}>
            <Text style={styles.missingTitle}>{error ? "Couldn't load this quest" : 'This quest is no longer available'}</Text>
            <Text style={styles.missingBody}>{error ?? 'Head back to see this week’s quests.'}</Text>
          </View>
        ) : null}
        {quest ? <Details quest={quest} /> : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: colors.bg },
  hero: { paddingHorizontal: 18, paddingBottom: 16 },
  back: { alignSelf: 'flex-start', marginBottom: 10 },
  backText: { color: 'rgba(255,255,255,0.85)', fontSize: 16, fontWeight: '500' },
  eyebrow: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  heroTitle: { flex: 1, color: '#fff', fontSize: 21, fontWeight: '600' },
  pill: { backgroundColor: colors.green50, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  pillText: { color: colors.green600, fontSize: 12, fontWeight: '600' },
  body: { padding: 14 },
  spinner: { marginTop: 32 },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.purple800,
    borderRadius: 13,
    padding: 13,
    marginBottom: 14,
  },
  bannerIcon: {
    width: 46,
    height: 46,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.13)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  bannerEmoji: { fontSize: 24 },
  bannerEyebrow: { color: colors.purple200, fontSize: 11, fontWeight: '600', letterSpacing: 0.9, textTransform: 'uppercase' },
  bannerMain: { color: '#fff', fontSize: 17, fontWeight: '600', marginTop: 2 },
  bannerNote: { color: colors.purple200, fontSize: 12, marginTop: 3 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    color: colors.textLight,
    marginBottom: 4,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 13,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: 13,
    marginBottom: 14,
  },
  gapTop: { marginTop: 10 },
  checkRow: { flexDirection: 'row', alignItems: 'center' },
  checkIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: colors.purple50,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  checkEmoji: { fontSize: 16 },
  checkText: { flex: 1, fontSize: 14, color: colors.textMid, lineHeight: 20 },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start' },
  stepNum: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.purple50,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  stepNumFun: { backgroundColor: colors.green50 },
  stepNumText: { fontSize: 12, fontWeight: '600', color: colors.purple600 },
  stepNumTextFun: { color: colors.green600 },
  stepText: { flex: 1, fontSize: 14, color: colors.textMid, lineHeight: 20, paddingTop: 2 },
  cta: { borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginBottom: 16 },
  ctaText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  location: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 11,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: 11,
    marginBottom: 6,
  },
  locationIcon: {
    width: 30,
    height: 30,
    borderRadius: 7,
    backgroundColor: colors.amber50,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  locationEmoji: { fontSize: 14 },
  locationName: { fontSize: 14, fontWeight: '600', color: colors.text },
  locationAddress: { fontSize: 12, color: colors.textLight, marginTop: 1 },
  locationsNote: { fontSize: 12, color: colors.textLight, textAlign: 'center', marginTop: 6 },
  missingTitle: { fontSize: 15, fontWeight: '600', color: colors.text, marginBottom: 4 },
  missingBody: { fontSize: 13, color: colors.textMid, lineHeight: 19 },
});
