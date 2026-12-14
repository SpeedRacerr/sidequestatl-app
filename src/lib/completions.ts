import { collection, doc, onSnapshot, query, serverTimestamp, setDoc, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';

import { useAuth } from '@/lib/auth-context';
import { auth, db } from '@/lib/firebase';
import type { Quest } from '@/lib/quests';
import { weekId } from '@/lib/week';

export type Completion = {
  questId: string;
  text: string;
  completedAt: Date | null;
};

type CompletionsState = { byQuest: Record<string, Completion>; loading: boolean };

// This week's completions for the signed-in person, keyed by quest id.
export function useCompletions(): CompletionsState {
  const { user } = useAuth();
  const uid = user?.uid;
  const [state, setState] = useState<CompletionsState>({ byQuest: {}, loading: true });

  useEffect(() => {
    if (!uid) {
      setState({ byQuest: {}, loading: false });
      return;
    }
    const q = query(collection(db, 'users', uid, 'completions'), where('weekId', '==', weekId()));
    // Only count completions the server has accepted, so a rejected save never
    // flashes as complete.
    return onSnapshot(
      q,
      { includeMetadataChanges: true },
      (snap) => {
        const byQuest: Record<string, Completion> = {};
        snap.docs.forEach((d) => {
          if (d.metadata.hasPendingWrites) return;
          const data = d.data();
          byQuest[String(data.questId)] = {
            questId: String(data.questId),
            text: String(data.text ?? ''),
            completedAt: data.completedAt?.toDate?.() ?? null,
          };
        });
        setState({ byQuest, loading: false });
      },
      () => setState({ byQuest: {}, loading: false }),
    );
  }, [uid]);

  return state;
}

// Records a personal quest as complete for this week. The security rules allow
// one record per quest per week and reject anything that is not a personal quest.
export async function completePersonalQuest(quest: Quest, text: string): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('not-signed-in');
  const week = weekId();
  await setDoc(doc(db, 'users', uid, 'completions', `${week}_${quest.id}`), {
    questId: quest.id,
    weekId: week,
    category: 'personal',
    title: quest.title,
    reward: quest.reward,
    questIcon: quest.questIcon,
    rewardIcon: quest.rewardIcon,
    text,
    completedAt: serverTimestamp(),
  });
}
