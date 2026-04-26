import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Theme = 'dark' | 'light';

interface SettingsState {
  theme: Theme;
  defaultKeyId: string | null;
  defaultModel: string;
  customPatterns: string[];
  setTheme: (t: Theme) => void;
  setDefaultKeyId: (id: string | null) => void;
  setDefaultModel: (m: string) => void;
  addPattern: (p: string) => void;
  removePattern: (p: string) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'dark',
      defaultKeyId: null,
      defaultModel: '',
      customPatterns: [],
      setTheme: (theme) => set({ theme }),
      setDefaultKeyId: (id) => set({ defaultKeyId: id }),
      setDefaultModel: (m) => set({ defaultModel: m }),
      addPattern: (p) => set((s) => ({ customPatterns: [...s.customPatterns, p] })),
      removePattern: (p) =>
        set((s) => ({ customPatterns: s.customPatterns.filter((x) => x !== p) })),
    }),
    { name: 'ff-settings' }
  )
);
