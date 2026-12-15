import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';

const TOKEN_KEY = 'session_token';

type SessionState = {
  token: string | null;
  start: (token: string) => void;
  end: () => void;
};

function readToken(): string | null {
  try {
    return SecureStore.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export const useSessionStore = create<SessionState>((set) => ({
  token: readToken(),
  start: (token) => {
    SecureStore.setItem(TOKEN_KEY, token);
    set({ token });
  },
  end: () => {
    void SecureStore.deleteItemAsync(TOKEN_KEY).catch(() => undefined);
    set({ token: null });
  },
}));
