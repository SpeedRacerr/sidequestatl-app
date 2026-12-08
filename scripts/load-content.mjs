// Loads content/quests.json into the Firestore "quests" collection.
//
//   npm run check-content   validates the file only; touches nothing
//   npm run load-content    validates, then replaces the quests in Firebase
//
// Needs a Firebase service account key in the project folder (never committed):
// Firebase console > Project settings > Service accounts > Generate new private key.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const EXPECTED_PROJECT = 'sidequestatl-ccbc6';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const checkOnly = process.argv.includes('--check');

function fail(message) {
  console.error(`\nStopped: ${message}\n`);
  process.exit(1);
}

function validate(quests) {
  const problems = [];
  const ids = new Set();
  const isText = (v) => typeof v === 'string' && v.trim().length > 0;

  quests.forEach((q, i) => {
    const where = `Quest ${i + 1} (${q?.id ?? 'no id'})`;
    if (!isText(q.id) || !/^[a-z0-9-]+$/.test(q.id)) problems.push(`${where}: "id" must be lowercase letters, numbers and dashes`);
    if (ids.has(q.id)) problems.push(`${where}: "id" is used more than once`);
    ids.add(q.id);
    if (!Number.isInteger(q.order)) problems.push(`${where}: "order" must be a whole number`);
    if (q.category !== 'community' && q.category !== 'personal') problems.push(`${where}: "category" must be community or personal`);
    for (const field of ['title', 'reward', 'questIcon', 'rewardIcon', 'checklistTitle']) {
      if (!isText(q[field])) problems.push(`${where}: "${field}" is missing`);
    }
    if (!Array.isArray(q.checklist) || q.checklist.length === 0) problems.push(`${where}: "checklist" needs at least one item`);
    else q.checklist.forEach((c, n) => {
      if (!isText(c?.icon) || !isText(c?.text)) problems.push(`${where}: checklist item ${n + 1} needs "icon" and "text"`);
    });
    if (!Array.isArray(q.steps) || q.steps.some((s) => !isText(s))) problems.push(`${where}: "steps" must be a list of sentences (it can be empty)`);
    if (q.category === 'community' && Array.isArray(q.steps) && q.steps.length === 0) problems.push(`${where}: community quests need "steps"`);
    if (!Array.isArray(q.locations) || q.locations.length === 0) problems.push(`${where}: "locations" needs at least one location`);
    else q.locations.forEach((l, n) => {
      if (!isText(l?.name) || !isText(l?.address)) problems.push(`${where}: location ${n + 1} needs "name" and "address"`);
    });
  });
  return problems;
}

let quests;
try {
  const raw = await readFile(path.join(root, 'content', 'quests.json'), 'utf8');
  quests = JSON.parse(raw).quests;
} catch (err) {
  fail(`could not read content/quests.json. ${err.message}`);
}
if (!Array.isArray(quests) || quests.length === 0) fail('content/quests.json has no quests.');

const problems = validate(quests);
if (problems.length > 0) {
  console.error('\nThe content file has problems:');
  problems.forEach((p) => console.error(`  - ${p}`));
  fail('fix the items above and run again. Nothing was changed in Firebase.');
}
console.log(`Content file looks good: ${quests.length} quests.`);
if (checkOnly) process.exit(0);

const files = await readdir(root);
const keyFile = files.find((f) => f === 'service-account.json') ?? files.find((f) => f.includes('firebase-adminsdk') && f.endsWith('.json'));
if (!keyFile) fail('no service account key found in the project folder. See the README for how to download one.');

const key = JSON.parse(await readFile(path.join(root, keyFile), 'utf8'));
if (key.project_id !== EXPECTED_PROJECT) fail(`the key is for project "${key.project_id}", expected "${EXPECTED_PROJECT}".`);

const { initializeApp, cert } = await import('firebase-admin/app');
const { getFirestore } = await import('firebase-admin/firestore');
initializeApp({ credential: cert(key) });
const db = getFirestore();

const collection = db.collection('quests');
const existing = await collection.get();
const keep = new Set(quests.map((q) => q.id));
const batch = db.batch();

let removed = 0;
existing.forEach((doc) => {
  if (!keep.has(doc.id)) {
    batch.delete(doc.ref);
    removed += 1;
  }
});
for (const { id, ...data } of quests) {
  batch.set(collection.doc(id), data);
}
await batch.commit();

console.log(`Loaded ${quests.length} quests into Firebase. Removed ${removed} that are not in the file.`);
