import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface ApiKey {
  id: string;
  provider: string;
  label: string;
  model?: string;
  created_at: number;
  updated_at: number;
}

interface KeysState {
  keys: ApiKey[];
  selectedKeyId: string | null;
  setKeys: (keys: ApiKey[]) => void;
  addKey: (key: ApiKey) => void;
  removeKey: (id: string) => void;
  updateKey: (id: string, data: Partial<ApiKey>) => void;
  selectKey: (id: string | null) => void;
}

export const useKeysStore = create<KeysState>()(
  persist(
    (set) => ({
      keys: [],
      selectedKeyId: null,
      setKeys: (keys) => set({ keys }),
      addKey: (key) => set((s) => ({ keys: [...s.keys, key] })),
      removeKey: (id) =>
        set((s) => ({
          keys: s.keys.filter((k) => k.id !== id),
          selectedKeyId: s.selectedKeyId === id ? null : s.selectedKeyId,
        })),
      updateKey: (id, data) =>
        set((s) => ({ keys: s.keys.map((k) => (k.id === id ? { ...k, ...data } : k)) })),
      selectKey: (id) => set({ selectedKeyId: id }),
    }),
    { name: 'ff-keys-meta' }
  )
);
