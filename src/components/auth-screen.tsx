import { FirebaseError } from 'firebase/app';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { auth } from '@/lib/firebase';
import { colors } from '@/lib/theme';

function friendlyError(err: unknown): string {
  const code = err instanceof FirebaseError ? err.code : '';
  switch (code) {
    case 'auth/invalid-email':
      return "That email doesn't look right. Check it and try again.";
    case 'auth/email-already-in-use':
      return 'That email already has an account. Try signing in.';
    case 'auth/weak-password':
      return 'Use a password with at least 6 characters.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return "That email and password don't match. Try again.";
    case 'auth/network-request-failed':
      return "Couldn't reach the server. Check your connection.";
    case 'auth/too-many-requests':
      return 'Too many attempts. Wait a minute and try again.';
    default:
      return 'Something went wrong. Try again.';
  }
}

export function AuthScreen({ onBack }: { onBack?: () => void }) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isSignup = mode === 'signup';

  async function submit() {
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      if (isSignup) {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
    } catch (err) {
      setError(friendlyError(err));
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.inner}>
        <Text style={styles.name}>SideQuestATL</Text>
        <Text style={styles.tagline} numberOfLines={1} adjustsFontSizeToFit>Do Good. Shop Local. Get Rewarded.</Text>

        <TextInput
          style={styles.input}
          placeholder="name@email.com"
          placeholderTextColor={colors.textLight}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          textContentType="emailAddress"
          value={email}
          onChangeText={(t) => {
            setEmail(t);
            setError(null);
          }}
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor={colors.textLight}
          secureTextEntry
          textContentType={isSignup ? 'newPassword' : 'password'}
          value={password}
          onChangeText={(t) => {
            setPassword(t);
            setError(null);
          }}
          onSubmitEditing={submit}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Pressable style={[styles.button, busy && styles.buttonBusy]} onPress={submit} disabled={busy}>
          {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{isSignup ? 'Create Account' : 'Sign In'}</Text>}
        </Pressable>

        <Pressable
          onPress={() => {
            setMode(isSignup ? 'signin' : 'signup');
            setError(null);
          }}
          hitSlop={12}>
          <Text style={styles.switch}>{isSignup ? 'Already have an account? Sign in' : 'New here? Create an account'}</Text>
        </Pressable>

        {onBack ? (
          <Pressable onPress={onBack} hitSlop={12}>
            <Text style={styles.back}>← Back</Text>
          </Pressable>
        ) : null}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.purple900 },
  inner: { flex: 1, justifyContent: 'center', paddingHorizontal: 28 },
  name: { color: '#fff', fontSize: 36, fontWeight: '700', textAlign: 'center', letterSpacing: -1 },
  tagline: { color: colors.purple200, fontSize: 15, textAlign: 'center', marginTop: 8, marginBottom: 36 },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    color: colors.text,
    marginBottom: 10,
  },
  error: { color: '#F7C1C1', fontSize: 14, marginBottom: 10, marginTop: 2 },
  button: {
    backgroundColor: colors.teal400,
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 6,
    minHeight: 52,
    justifyContent: 'center',
  },
  buttonBusy: { opacity: 0.7 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  switch: { color: colors.purple200, fontSize: 14, textAlign: 'center', marginTop: 20 },
  back: { color: 'rgba(255,255,255,0.55)', fontSize: 14, textAlign: 'center', marginTop: 18 },
});
