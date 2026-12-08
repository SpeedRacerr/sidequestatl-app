import type { PropsWithChildren } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '@/lib/theme';

type Props = PropsWithChildren<{ title: string; subtitle: string; icon: string; note: string; heroColor?: string }>;

// Stand-in for a tab whose real screen arrives in a later milestone.
export function PlaceholderScreen({ title, subtitle, icon, note, heroColor = colors.purple900, children }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.screen}>
      <View style={[styles.hero, { paddingTop: insets.top + 12, backgroundColor: heroColor }]}>
        <Text style={styles.heroTitle}>{title}</Text>
        <Text style={styles.heroSub}>{subtitle}</Text>
      </View>
      <View style={styles.body}>
        <Text style={styles.icon}>{icon}</Text>
        <Text style={styles.comingSoon}>Coming Soon</Text>
        <Text style={styles.note}>{note}</Text>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  hero: { paddingHorizontal: 18, paddingBottom: 18 },
  heroTitle: { color: '#fff', fontSize: 22, fontWeight: '600' },
  heroSub: { color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 4 },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  icon: { fontSize: 44, marginBottom: 12 },
  comingSoon: { fontSize: 17, fontWeight: '600', color: colors.text, marginBottom: 6 },
  note: { fontSize: 14, color: colors.textMid, textAlign: 'center', lineHeight: 20 },
});
