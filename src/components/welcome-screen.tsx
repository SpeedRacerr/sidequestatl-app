import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/lib/theme';

const EXAMPLES = [
  { quest: '🥫', reward: '🍕', title: 'Donate Canned Food', earn: 'Earn 50% Off a Large Pizza' },
  { quest: '🐶', reward: '☕', title: 'Donate Pet Food', earn: 'Earn a Free House Coffee' },
  { quest: '❤️', reward: '🍦', title: 'Tell a Friend You Appreciate Them', earn: 'Earn 50% Off Ice Cream' },
];

export function WelcomeScreen({ onGetStarted }: { onGetStarted: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom + 16 }]}>
      <View style={styles.orbTop} />
      <View style={styles.orbBottom} />

      <View style={styles.center}>
        <View style={styles.iconBox}>
          <Image source={require('@/assets/quest-icon.png')} style={styles.icon} contentFit="contain" />
        </View>
        <Text style={styles.name}>SideQuestATL</Text>
        <Text style={styles.tagline}>Do Good. Shop Local. Get Rewarded.</Text>

        <View style={styles.examples}>
          {EXAMPLES.map((e) => (
            <View key={e.title} style={styles.example}>
              <Text style={styles.emoji}>{e.quest}</Text>
              <Text style={styles.arrow}>→</Text>
              <Text style={styles.emoji}>{e.reward}</Text>
              <View style={styles.exampleText}>
                <Text style={styles.exampleTitle}>{e.title}</Text>
                <Text style={styles.exampleEarn}>{e.earn}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      <Pressable style={styles.button} onPress={onGetStarted}>
        <Text style={styles.buttonText}>Get Started</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.purple900, paddingHorizontal: 24, overflow: 'hidden' },
  orbTop: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(83,74,183,0.22)',
    top: -80,
    right: -90,
  },
  orbBottom: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(29,158,117,0.14)',
    bottom: 60,
    left: -70,
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  iconBox: {
    width: 96,
    height: 96,
    borderRadius: 24,
    backgroundColor: '#fff',
    padding: 6,
    marginBottom: 20,
  },
  icon: { flex: 1 },
  name: { color: '#fff', fontSize: 36, fontWeight: '700', letterSpacing: -1 },
  tagline: { color: colors.purple200, fontSize: 15, marginTop: 8, marginBottom: 32, textAlign: 'center' },
  examples: { alignSelf: 'stretch', gap: 8 },
  example: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.09)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.14)',
    borderRadius: 13,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  emoji: { fontSize: 22 },
  arrow: { color: 'rgba(255,255,255,0.35)', fontSize: 13, marginHorizontal: 5 },
  exampleText: {
    flex: 1,
    marginLeft: 12,
    paddingLeft: 12,
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderLeftColor: 'rgba(255,255,255,0.18)',
  },
  exampleTitle: { color: colors.purple50, fontSize: 14, fontWeight: '600' },
  exampleEarn: { color: colors.purple200, fontSize: 13, marginTop: 2 },
  button: { backgroundColor: colors.teal400, borderRadius: 12, paddingVertical: 15, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
