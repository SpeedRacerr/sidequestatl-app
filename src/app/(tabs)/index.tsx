import { useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCompletions } from '@/lib/completions';
import { useQuests, type Quest } from '@/lib/quests';
import { colors } from '@/lib/theme';
import { BONUS_REWARD, weekRangeLabel } from '@/lib/week';

function QuestRow({ quest, last, complete }: { quest: Quest; last: boolean; complete: boolean }) {
  const router = useRouter();
  const tint = quest.category === 'personal' ? colors.teal50 : colors.amber50;
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/quest/[id]', params: { id: quest.id } })}
      style={({ pressed }) => [styles.row, !last && styles.rowBorder, pressed && styles.rowPressed]}>
        <View style={styles.iconPair}>
          <View style={[styles.icon, { backgroundColor: tint }]}>
            <Text style={styles.iconText}>{quest.questIcon}</Text>
          </View>
          <Text style={styles.arrow}>→</Text>
          <View style={[styles.icon, { backgroundColor: tint }]}>
            <Text style={styles.iconText}>{quest.rewardIcon}</Text>
          </View>
        </View>
        <View style={styles.rowText}>
          <Text style={styles.questName}>{quest.title}</Text>
          <Text style={styles.questReward}>Reward: {quest.reward}</Text>
        </View>
        {complete ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>✓ Complete</Text>
          </View>
        ) : null}
    </Pressable>
  );
}

function Section({ label, quests, done }: { label: string; quests: Quest[]; done: Record<string, unknown> }) {
  if (quests.length === 0) return null;
  return (
    <View style={styles.section}>
      <Text style={styles.sectionLabel}>{label}</Text>
      <View style={styles.card}>
        {quests.map((q, i) => (
          <QuestRow key={q.id} quest={q} last={i === quests.length - 1} complete={q.id in done} />
        ))}
      </View>
    </View>
  );
}

function ProgressBar({ done, total, trackColor }: { done: number; total: number; trackColor: string }) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return (
    <View style={[styles.track, { backgroundColor: trackColor }]}>
      <View style={[styles.fill, { width: `${pct}%` }]} />
    </View>
  );
}

export default function WeeklyQuests() {
  const insets = useSafeAreaInsets();
  const { quests, loading, error } = useQuests();

  const community = quests.filter((q) => q.category === 'community');
  const personal = quests.filter((q) => q.category === 'personal');

  const { byQuest } = useCompletions();
  const total = quests.length;
  const done = quests.filter((q) => q.id in byQuest).length;

  return (
    <View style={styles.screen}>
      <View style={[styles.hero, { paddingTop: insets.top + 12 }]}>
        <Text style={styles.eyebrow}>{weekRangeLabel()}</Text>
        <Text style={styles.heroTitle}>This Week's Quests</Text>
        <View style={styles.progressLabels}>
          <Text style={styles.progressText}>Your Progress</Text>
          <Text style={styles.progressText}>
            {done} of {total} Done
          </Text>
        </View>
        <ProgressBar done={done} total={total} trackColor="rgba(255,255,255,0.15)" />
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        {loading ? <ActivityIndicator color={colors.purple600} style={styles.spinner} /> : null}

        {error ? (
          <View style={styles.notice}>
            <Text style={styles.noticeTitle}>Couldn't load quests</Text>
            <Text style={styles.noticeBody}>{error}</Text>
          </View>
        ) : null}

        {!loading && !error && total === 0 ? (
          <View style={styles.notice}>
            <Text style={styles.noticeTitle}>No quests yet</Text>
            <Text style={styles.noticeBody}>New quests drop every week. Check back soon.</Text>
          </View>
        ) : null}

        <Section label="Community Quests" quests={community} done={byQuest} />
        <Section label="Personal Quests" quests={personal} done={byQuest} />

        {total > 0 ? (
          <View style={styles.bonus}>
            <View style={styles.bonusIcon}>
              <Text style={styles.bonusIconText}>⭐</Text>
            </View>
            <View style={styles.bonusText}>
              <Text style={styles.bonusTitle}>Complete All {total} — Unlock a Bonus</Text>
              <Text style={styles.bonusSub}>Bonus: {BONUS_REWARD}</Text>
              <View style={styles.progressLabels}>
                <Text style={styles.bonusProgress}>Progress</Text>
                <Text style={styles.bonusProgress}>
                  {done} of {total} Done
                </Text>
              </View>
              <ProgressBar done={done} total={total} trackColor="rgba(255,255,255,0.15)" />
            </View>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  hero: { backgroundColor: colors.purple900, paddingHorizontal: 18, paddingBottom: 18 },
  eyebrow: {
    color: colors.purple200,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  heroTitle: { color: '#fff', fontSize: 22, fontWeight: '600' },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, marginBottom: 6 },
  progressText: { color: colors.purple200, fontSize: 12 },
  track: { height: 4, borderRadius: 2, overflow: 'hidden' },
  fill: { height: 4, borderRadius: 2, backgroundColor: colors.teal400 },
  body: { padding: 14, paddingBottom: 24 },
  spinner: { marginTop: 32 },
  section: { marginBottom: 14 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
    color: colors.textLight,
    marginBottom: 6,
  },
  card: { backgroundColor: colors.surface, borderRadius: 13, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 12 },
  badge: { backgroundColor: colors.green50, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 4, marginLeft: 8 },
  badgeText: { color: colors.green600, fontSize: 11, fontWeight: '600' },
  rowPressed: { backgroundColor: 'rgba(0,0,0,0.04)' },
  rowBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  iconPair: { flexDirection: 'row', alignItems: 'center' },
  icon: { width: 34, height: 34, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  iconText: { fontSize: 18 },
  arrow: { color: 'rgba(0,0,0,0.25)', marginHorizontal: 4, fontSize: 13 },
  rowText: { flex: 1, marginLeft: 12, paddingLeft: 12, borderLeftWidth: StyleSheet.hairlineWidth, borderLeftColor: colors.border },
  questName: { fontSize: 15, fontWeight: '600', color: colors.text },
  questReward: { fontSize: 13, color: colors.textLight, marginTop: 2 },
  notice: { backgroundColor: colors.surface, borderRadius: 13, padding: 16, marginBottom: 14 },
  noticeTitle: { fontSize: 15, fontWeight: '600', color: colors.text, marginBottom: 4 },
  noticeBody: { fontSize: 13, color: colors.textMid, lineHeight: 19 },
  bonus: { flexDirection: 'row', backgroundColor: colors.purple900, borderRadius: 13, padding: 14 },
  bonusIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: colors.purple600,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  bonusIconText: { fontSize: 15 },
  bonusText: { flex: 1 },
  bonusTitle: { color: '#fff', fontSize: 14, fontWeight: '600' },
  bonusSub: { color: colors.purple200, fontSize: 12, marginTop: 2 },
  bonusProgress: { color: colors.purple200, fontSize: 11 },
});
