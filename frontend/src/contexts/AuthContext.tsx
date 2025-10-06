import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Verificar sessão atual
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Escutar mudanças na autenticação
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          nome_completo: fullName,
        },
      },
    });
    if (error) throw error;

    // Criar perfil do usuário
    if (data.user) {
      await supabase.from('profiles').insert([
        {
          id: data.user.id,
          email: data.user.email,
          nome_completo: fullName,
        },
      ]);

      // Criar categorias padrão
      const categoriasDefault = [
        { nome: 'Alimentação', tipo: 'despesa', cor: '#ef4444', icone: 'utensils' },
        { nome: 'Transporte', tipo: 'despesa', cor: '#3b82f6', icone: 'car' },
        { nome: 'Moradia', tipo: 'despesa', cor: '#8b5cf6', icone: 'home' },
        { nome: 'Saúde', tipo: 'despesa', cor: '#10b981', icone: 'heart' },
        { nome: 'Educação', tipo: 'despesa', cor: '#f59e0b', icone: 'book' },
        { nome: 'Lazer', tipo: 'despesa', cor: '#ec4899', icone: 'smile' },
        { nome: 'Salário', tipo: 'receita', cor: '#22c55e', icone: 'dollar-sign' },
        { nome: 'Investimentos', tipo: 'receita', cor: '#06b6d4', icone: 'trending-up' },
      ];

      await supabase.from('categorias').insert(
        categoriasDefault.map((cat) => ({ ...cat, user_id: data.user!.id }))
      );
    }
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  const value = {
    user,
    session,
    loading,
    signIn,
    signUp,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

