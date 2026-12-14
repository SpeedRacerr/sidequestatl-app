import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { completePersonalQuest, useCompletions, type Completion } from '@/lib/completions';
import { useQuests, type Quest } from '@/lib/quests';
import { colors } from '@/lib/theme';
import { expiresLabel } from '@/lib/week';

function isFunStep(step: string) {
  return step.includes('💃');
}

function SectionLabel({ children }: { children: string }) {
  return <Text style={styles.sectionLabel}>{children}</Text>;
}

function PersonalSubmit({ quest }: { quest: Quest }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    const trimmed = text.trim();
    if (!trimmed) {
      setError('Write a few words first.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await completePersonalQuest(quest, trimmed);
    } catch {
      setError("Couldn't save your quest. Check your connection and try again.");
      setBusy(false);
    }
  }

  return (
    <>
      <SectionLabel>Your Entry</SectionLabel>
      <TextInput
        style={styles.entryInput}
        placeholder="Write a sentence or two about it"
        placeholderTextColor={colors.textLight}
        multiline
        maxLength={2000}
        value={text}
        onChangeText={(t) => {
          setText(t);
          setError(null);
        }}
      />
      <Text style={styles.entryHint}>Saved to Your Personal Quest Diary</Text>
      {error ? <Text style={styles.entryError}>{error}</Text> : null}
      <Pressable style={[styles.cta, styles.ctaPersonal, busy && styles.ctaBusy]} onPress={submit} disabled={busy}>
        {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.ctaText}>Complete Quest</Text>}
      </Pressable>
    </>
  );
}

function CompletedCard({ quest, completion }: { quest: Quest; completion: Completion }) {
  return (
    <View style={styles.done}>
      <View style={styles.doneCheck}>
        <Text style={styles.doneCheckText}>✓</Text>
      </View>
      <Text style={styles.doneTitle}>Quest Complete!</Text>
      <Text style={styles.doneBody}>
        Show This Screen at a Participating Location to Claim Your {quest.reward}.
      </Text>
      {completion.text ? (
        <View style={styles.doneEntry}>
          <Text style={styles.doneEntryLabel}>Your Entry</Text>
          <Text style={styles.doneEntryText}>{completion.text}</Text>
        </View>
      ) : null}
    </View>
  );
}

function Details({ quest, completion, completionsLoading }: { quest: Quest; completion?: Completion; completionsLoading: boolean }) {
  const router = useRouter();
  const community = quest.category === 'community';
  const accent = community ? colors.purple600 : colors.green600;

  return (
    <>
      {completion ? <CompletedCard quest={quest} completion={completion} /> : null}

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

      {community && !completion ? (
        <Pressable style={[styles.cta, { backgroundColor: accent }]} onPress={() => router.navigate('/scanner')}>
          <Text style={styles.ctaText}>📷 Scan QR Code</Text>
        </Pressable>
      ) : null}

      {!community && !completion && !completionsLoading ? <PersonalSubmit quest={quest} /> : null}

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
  const { byQuest, loading: completionsLoading } = useCompletions();
  const completion = quest ? byQuest[quest.id] : undefined;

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

      <ScrollView
        contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + 24 }]}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets>
        {loading ? <ActivityIndicator color={colors.purple600} style={styles.spinner} /> : null}
        {!loading && !quest ? (
          <View style={styles.card}>
            <Text style={styles.missingTitle}>{error ? "Couldn't load this quest" : 'This quest is no longer available'}</Text>
            <Text style={styles.missingBody}>{error ?? 'Head back to see this week’s quests.'}</Text>
          </View>
        ) : null}
        {quest ? <Details quest={quest} completion={completion} completionsLoading={completionsLoading} /> : null}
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
  ctaPersonal: { backgroundColor: colors.green600, minHeight: 50, justifyContent: 'center' },
  ctaBusy: { opacity: 0.7 },
  entryInput: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(0,0,0,0.2)',
    padding: 12,
    minHeight: 96,
    fontSize: 15,
    lineHeight: 21,
    color: colors.text,
    textAlignVertical: 'top',
  },
  entryHint: { fontSize: 12, color: colors.textLight, textAlign: 'center', marginTop: 6, marginBottom: 10 },
  entryError: { fontSize: 13, color: colors.red, textAlign: 'center', marginBottom: 10 },
  done: { backgroundColor: colors.teal50, borderRadius: 13, padding: 16, alignItems: 'center', marginBottom: 14 },
  doneCheck: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.teal400,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  doneCheckText: { color: '#fff', fontSize: 22, fontWeight: '700' },
  doneTitle: { fontSize: 17, fontWeight: '600', color: colors.teal800 },
  doneBody: { fontSize: 13, color: colors.teal800, textAlign: 'center', lineHeight: 19, marginTop: 4 },
  doneEntry: { alignSelf: 'stretch', backgroundColor: colors.surface, borderRadius: 10, padding: 12, marginTop: 12 },
  doneEntryLabel: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    color: colors.textLight,
    marginBottom: 4,
  },
  doneEntryText: { fontSize: 14, color: colors.text, lineHeight: 20, fontStyle: 'italic' },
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
