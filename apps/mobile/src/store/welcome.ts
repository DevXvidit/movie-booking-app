import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';

import { useSessionStore } from '@/store/session';

const WELCOME_KEY = 'welcome_done';

type WelcomeState = {
  isDone: boolean;
  finish: () => void;
};

function readDone(): boolean {
  try {
    return SecureStore.getItem(WELCOME_KEY) !== null || useSessionStore.getState().token !== null;
  } catch {
    return false;
  }
}

export const useWelcomeStore = create<WelcomeState>((set) => ({
  isDone: readDone(),
  finish: () => {
    void SecureStore.setItemAsync(WELCOME_KEY, '1').catch(() => undefined);
    set({ isDone: true });
  },
}));
