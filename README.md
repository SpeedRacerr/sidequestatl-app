# SideQuestATL

The SideQuestATL mobile app for iPhone and Android, built with Expo (React Native) and Firebase.

## Milestone 1

- Sign up, sign in, and sign out with email and password
- Weekly Quests screen that loads live from the `quests` collection in Firestore

## Run it

```bash
npm install
npx expo start
```

Then scan the QR code with your phone.

## Setup

1. Paste your Firebase project values into `src/lib/firebase-config.ts`.
2. Copy the contents of `firestore.rules` into the Firebase console under Firestore Database > Rules.

## Where things live

- `src/app/` screens (each file is a screen)
- `src/components/` shared UI
- `src/lib/` Firebase setup, sign-in state, quest loading, colors
- `firestore.rules` who can read and write what in the database
