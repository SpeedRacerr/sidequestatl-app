import { signOut } from 'firebase/auth';
import { Pressable, StyleSheet, Text } from 'react-native';

import { PlaceholderScreen } from '@/components/placeholder-screen';
import { useAuth } from '@/lib/auth-context';
import { auth } from '@/lib/firebase';
import { colors } from '@/lib/theme';

export default function Profile() {
  const { user } = useAuth();
  return (
    <PlaceholderScreen
      title="Profile"
      subtitle={user?.email ?? ''}
      icon="👤"
      note="Your stats, badges, quest history and diary arrive with the Profile and Impact milestone.">
      <Pressable style={styles.signOut} onPress={() => signOut(auth)} hitSlop={8}>
        <Text style={styles.signOutText}>Sign Out</Text>
      </Pressable>
    </PlaceholderScreen>
  );
}

const styles = StyleSheet.create({
  signOut: {
    marginTop: 28,
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.purple600,
  },
  signOutText: { color: colors.purple600, fontSize: 15, fontWeight: '600' },
});
