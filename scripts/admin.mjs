// Shared setup for the scripts that talk to Firebase with the service account key.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const EXPECTED_PROJECT = 'sidequestatl-ccbc6';
export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function fail(message) {
  console.error(`\nStopped: ${message}\n`);
  process.exit(1);
}

// Finds the key in the project folder, checks it belongs to this project, and connects.
export async function connect() {
  const files = await readdir(root);
  const keyFile =
    files.find((f) => f === 'service-account.json') ??
    files.find((f) => f.includes('firebase-adminsdk') && f.endsWith('.json'));
  if (!keyFile) fail('no service account key found in the project folder. See the README for how to download one.');

  const key = JSON.parse(await readFile(path.join(root, keyFile), 'utf8'));
  if (key.project_id !== EXPECTED_PROJECT) {
    fail(`the key is for project "${key.project_id}", expected "${EXPECTED_PROJECT}".`);
  }

  const { initializeApp, cert } = await import('firebase-admin/app');
  return initializeApp({ credential: cert(key) });
}
