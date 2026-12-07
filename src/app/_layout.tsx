import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { AuthScreen } from '@/components/auth-screen';
import { AuthProvider, useAuth } from '@/lib/auth-context';
import { isFirebaseConfigured } from '@/lib/firebase';
import { colors } from '@/lib/theme';

function Gate() {
  const { user, loading } = useAuth();

  if (!isFirebaseConfigured) {
    return (
      <View style={styles.center}>
        <Text style={styles.setupTitle}>Firebase isn't connected yet</Text>
        <Text style={styles.setupBody}>Paste your project values into src/lib/firebase-config.ts.</Text>
      </View>
    );
  }
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color="#fff" />
      </View>
    );
  }
  if (!user) {
    return <AuthScreen />;
  }
  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="light" />
      <Gate />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, backgroundColor: colors.purple900, alignItems: 'center', justifyContent: 'center', padding: 32 },
  setupTitle: { color: '#fff', fontSize: 20, fontWeight: '600', marginBottom: 8, textAlign: 'center' },
  setupBody: { color: colors.purple200, fontSize: 14, textAlign: 'center', lineHeight: 20 },
});
