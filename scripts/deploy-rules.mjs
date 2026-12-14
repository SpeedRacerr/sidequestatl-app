// Publishes firestore.rules to Firebase.
//
//   npm run deploy-rules
//
// Firebase checks the rules before accepting them, so a mistake in the file is
// rejected and the rules already in place stay as they are.
import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { connect, fail, root } from './admin.mjs';

const source = await readFile(path.join(root, 'firestore.rules'), 'utf8').catch((err) =>
  fail(`could not read firestore.rules. ${err.message}`),
);

await connect();
const { getSecurityRules } = await import('firebase-admin/security-rules');

try {
  const ruleset = await getSecurityRules().releaseFirestoreRulesetFromSource(source);
  console.log(`Security rules published (${ruleset.name}).`);
} catch (err) {
  fail(`Firebase did not accept the rules, so nothing changed. ${err.message}`);
}
