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
2. Publish the security rules with `npm run deploy-rules` (see below for the key it needs).

## Quest content

Quest content lives in `content/quests.json`. To put it into Firebase:

```bash
npm run check-content   # checks the file, changes nothing
npm run load-content    # checks, then replaces the quests in Firebase
npm run deploy-rules    # publishes firestore.rules to Firebase
```

`load-content` and `deploy-rules` need a service account key in this folder. Download it from the Firebase
console under Project settings > Service accounts > Generate new private key. The key is a
password to the whole database: keep it on your Mac and never commit or share it. Git is
set to ignore it.

## Where things live

- `src/app/` screens (each file is a screen)
- `src/components/` shared UI
- `src/lib/` Firebase setup, sign-in state, quest loading, colors
- `content/quests.json` this week's quests
- `scripts/load-content.mjs` loads the content file into Firebase
- `firestore.rules` who can read and write what in the database
