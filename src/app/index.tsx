import { signOut } from 'firebase/auth';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/lib/auth-context';
import { auth } from '@/lib/firebase';
import { useQuests, type Quest } from '@/lib/quests';
import { colors } from '@/lib/theme';

function QuestRow({ quest, last }: { quest: Quest; last: boolean }) {
  const tint = quest.category === 'personal' ? colors.teal50 : colors.amber50;
  return (
    <View style={[styles.row, !last && styles.rowBorder]}>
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
    </View>
  );
}

function Section({ label, quests }: { label: string; quests: Quest[] }) {
  if (quests.length === 0) return null;
  return (
    <View style={styles.section}>
      <Text style={styles.sectionLabel}>{label}</Text>
      <View style={styles.card}>
        {quests.map((q, i) => (
          <QuestRow key={q.id} quest={q} last={i === quests.length - 1} />
        ))}
      </View>
    </View>
  );
}

export default function WeeklyQuests() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { quests, loading, error } = useQuests();

  const community = quests.filter((q) => q.category === 'community');
  const personal = quests.filter((q) => q.category === 'personal');

  return (
    <View style={styles.screen}>
      <View style={[styles.hero, { paddingTop: insets.top + 12 }]}>
        <Text style={styles.heroTitle}>This Week's Quests</Text>
        <Text style={styles.heroSub}>{user?.email}</Text>
      </View>

      <ScrollView contentContainerStyle={[styles.body, { paddingBottom: insets.bottom + 24 }]}>
        {loading ? <ActivityIndicator color={colors.purple600} style={styles.spinner} /> : null}

        {error ? (
          <View style={styles.notice}>
            <Text style={styles.noticeTitle}>Couldn't load quests</Text>
            <Text style={styles.noticeBody}>{error}</Text>
          </View>
        ) : null}

        {!loading && !error && quests.length === 0 ? (
          <View style={styles.notice}>
            <Text style={styles.noticeTitle}>No quests yet</Text>
            <Text style={styles.noticeBody}>Quests added to the "quests" collection in Firebase show up here.</Text>
          </View>
        ) : null}

        <Section label="Community Quests" quests={community} />
        <Section label="Personal Quests" quests={personal} />

        <Pressable style={styles.signOut} onPress={() => signOut(auth)} hitSlop={8}>
          <Text style={styles.signOutText}>Sign Out</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  hero: { backgroundColor: colors.purple900, paddingHorizontal: 18, paddingBottom: 18 },
  heroTitle: { color: '#fff', fontSize: 22, fontWeight: '600' },
  heroSub: { color: colors.purple200, fontSize: 13, marginTop: 4 },
  body: { padding: 14 },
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
  signOut: { alignSelf: 'center', paddingVertical: 12, paddingHorizontal: 20, marginTop: 8 },
  signOutText: { color: colors.purple600, fontSize: 15, fontWeight: '500' },
});
