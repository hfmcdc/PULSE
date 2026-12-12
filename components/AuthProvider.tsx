'use client';
import { onIdTokenChanged, signInAnonymously, type User } from 'firebase/auth';
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { clientAuth, firebaseConfigured } from '@/lib/firebase/client';

interface AuthCtx { user: User | null; ready: boolean; configured: boolean; getToken: () => Promise<string | null> }
const Ctx = createContext<AuthCtx>({ user: null, ready: false, configured: false, getToken: async () => null });
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const settle = useRef<(u: User | null) => void>(() => {});
  const first = useRef<Promise<User | null>>(new Promise((r) => { settle.current = r; }));

  useEffect(() => {
    if (!firebaseConfigured) { setReady(true); settle.current(null); return; }
    const auth = clientAuth();
    return onIdTokenChanged(auth, (u) => {
      if (u) { setUser(u); setReady(true); settle.current(u); }
      else signInAnonymously(auth).catch(() => { setReady(true); settle.current(null); }); // guests play without registering
    });
  }, []);

  const value = useMemo<AuthCtx>(() => ({
    user, ready, configured: firebaseConfigured,
    getToken: async () => {
      if (!firebaseConfigured) return null;
      const u = (await Promise.race([first.current, new Promise<null>((r) => setTimeout(() => r(null), 5000))])) ?? clientAuth().currentUser;
      return u ? u.getIdToken() : null;
    },
  }), [user, ready]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
