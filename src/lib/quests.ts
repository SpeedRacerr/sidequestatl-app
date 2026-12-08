import { collection, onSnapshot, orderBy, query, type DocumentData } from 'firebase/firestore';
import { useEffect, useState } from 'react';

import { db } from '@/lib/firebase';

export type ChecklistItem = { icon: string; text: string };
export type QuestLocation = { name: string; address: string };

export type Quest = {
  id: string;
  title: string;
  reward: string;
  category: 'community' | 'personal';
  questIcon: string;
  rewardIcon: string;
  order: number;
  checklistTitle: string;
  checklist: ChecklistItem[];
  steps: string[];
  rewardNote: string;
  locations: QuestLocation[];
  locationsNote: string;
};

type QuestsState = { quests: Quest[]; loading: boolean; error: string | null };

function list(value: unknown): DocumentData[] {
  return Array.isArray(value) ? value.filter((v) => v && typeof v === 'object') : [];
}

function toQuest(id: string, data: DocumentData): Quest {
  return {
    id,
    title: String(data.title ?? ''),
    reward: String(data.reward ?? ''),
    category: data.category === 'personal' ? 'personal' : 'community',
    questIcon: String(data.questIcon ?? ''),
    rewardIcon: String(data.rewardIcon ?? ''),
    order: Number(data.order ?? 0),
    checklistTitle: String(data.checklistTitle ?? ''),
    checklist: list(data.checklist).map((c) => ({ icon: String(c.icon ?? ''), text: String(c.text ?? '') })),
    steps: Array.isArray(data.steps) ? data.steps.map((s: unknown) => String(s)) : [],
    rewardNote: String(data.rewardNote ?? ''),
    locations: list(data.locations).map((l) => ({ name: String(l.name ?? ''), address: String(l.address ?? '') })),
    locationsNote: String(data.locationsNote ?? ''),
  };
}

// Listens to the "quests" collection, so changes in Firebase show up live.
export function useQuests(): QuestsState {
  const [state, setState] = useState<QuestsState>({ quests: [], loading: true, error: null });

  useEffect(() => {
    const q = query(collection(db, 'quests'), orderBy('order'));
    return onSnapshot(
      q,
      (snap) => setState({ quests: snap.docs.map((d) => toQuest(d.id, d.data())), loading: false, error: null }),
      (err) => setState({ quests: [], loading: false, error: err.message }),
    );
  }, []);

  return state;
}
