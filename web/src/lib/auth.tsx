import { createContext, use, useEffect, useState, type ReactNode } from 'react';
import { supabase } from './supabase.ts';
import type { Role } from './types.ts';

export interface Account { id: string; name: string; role: Role }
type AuthState = { status: 'loading' } | { status: 'signedOut' } | { status: 'signedIn'; account: Account };
const AuthContext = createContext<AuthState>({ status: 'loading' });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [userId, setUserId] = useState<string | null | undefined>(supabase ? undefined : null);
  const [account, setAccount] = useState<Account | null>(null);

  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setUserId(session?.user.id ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!supabase || !userId) return;
    let current = true;
    supabase.from('profiles').select('id, full_name, role').eq('id', userId).single().then(({ data, error }) => {
      if (!current) return;
      if (error) { console.error(error); setUserId(null); return; }
      setAccount({ id: data.id, name: data.full_name, role: data.role });
    });
    return () => { current = false; };
  }, [userId]);

  const state: AuthState = userId === null ? { status: 'signedOut' }
    : userId && account?.id === userId ? { status: 'signedIn', account } : { status: 'loading' };
  return <AuthContext value={state}>{children}</AuthContext>;
}

export const useAuth = () => use(AuthContext);
