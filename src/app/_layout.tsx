import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { AuthScreen } from '@/components/auth-screen';
import { WelcomeScreen } from '@/components/welcome-screen';
import { AuthProvider, useAuth } from '@/lib/auth-context';
import { isFirebaseConfigured } from '@/lib/firebase';
import { colors } from '@/lib/theme';

function Gate() {
  const { user, loading } = useAuth();
  const [started, setStarted] = useState(false);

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
    return started ? <AuthScreen onBack={() => setStarted(false)} /> : <WelcomeScreen onGetStarted={() => setStarted(true)} />;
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
