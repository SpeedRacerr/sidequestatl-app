import { collection, onSnapshot, orderBy, query } from 'firebase/firestore';
import { useEffect, useState } from 'react';

import { db } from '@/lib/firebase';

export type Quest = {
  id: string;
  title: string;
  reward: string;
  category: 'community' | 'personal';
  questIcon: string;
  rewardIcon: string;
  order: number;
};

type QuestsState = { quests: Quest[]; loading: boolean; error: string | null };

// Listens to the "quests" collection, so edits in the Firebase console show up live.
export function useQuests(): QuestsState {
  const [state, setState] = useState<QuestsState>({ quests: [], loading: true, error: null });

  useEffect(() => {
    const q = query(collection(db, 'quests'), orderBy('order'));
    return onSnapshot(
      q,
      (snap) => {
        const quests = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title ?? ''),
            reward: String(data.reward ?? ''),
            category: data.category === 'personal' ? 'personal' : 'community',
            questIcon: String(data.questIcon ?? ''),
            rewardIcon: String(data.rewardIcon ?? ''),
            order: Number(data.order ?? 0),
          } satisfies Quest;
        });
        setState({ quests, loading: false, error: null });
      },
      (err) => setState({ quests: [], loading: false, error: err.message }),
    );
  }, []);

  return state;
}
