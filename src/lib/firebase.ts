import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, getReactNativePersistence, initializeAuth, type Auth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

import { firebaseConfig } from '@/lib/firebase-config';

export const isFirebaseConfigured = !firebaseConfig.apiKey.startsWith('PASTE_');

const firstInit = getApps().length === 0;
const app = firstInit ? initializeApp(firebaseConfig) : getApp();

// Keeps people signed in between app launches by storing the session on the device.
let authInstance: Auth;
if (firstInit) {
  authInstance = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
} else {
  authInstance = getAuth(app);
}

export const auth = authInstance;
export const db = getFirestore(app);
