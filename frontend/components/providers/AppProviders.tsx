'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PollarProvider } from '@pollar/react';
import '@pollar/react/styles.css';
import { Toaster } from 'sonner';
import type { UserRole, VoiceSettings } from '@/types';

export type ThemeMode = 'dark' | 'light';
export type LanguageCode = 'en' | 'es' | 'fr' | 'de';

interface AppContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (t: ThemeMode) => void;
  role: UserRole;
  setRole: (role: UserRole) => void;
  toggleRole: () => void;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  voiceSettings: VoiceSettings;
  setVoiceSettings: (next: VoiceSettings) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (c: boolean) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (o: boolean) => void;
}

const AppStateContext = createContext<AppContextValue | null>(null);

const DEFAULT_VOICE: VoiceSettings = {
  enabled: true,
  voiceId: 'elevenlabs-aria',
  voiceLabel: 'ElevenLabs Referee Voice',
  speed: 1.0,
  autoPlayVerdicts: true,
};

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 15_000,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  const [theme, setThemeState] = useState<ThemeMode>('dark');
  const [role, setRoleState] = useState<UserRole>('client');
  const [language, setLanguageState] = useState<LanguageCode>('en');
  const [voiceSettings, setVoiceSettingsState] = useState<VoiceSettings>(DEFAULT_VOICE);
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const savedTheme = (localStorage.getItem('gp_theme') as ThemeMode) || 'dark';
      const savedRole = (localStorage.getItem('gp_role') as UserRole) || 'client';
      const savedLang = (localStorage.getItem('gp_lang') as LanguageCode) || 'en';
      const savedVoice = localStorage.getItem('gp_voice');

      setThemeState(savedTheme);
      setRoleState(savedRole);
      setLanguageState(savedLang);
      if (savedVoice) {
        try {
          setVoiceSettingsState(JSON.parse(savedVoice));
        } catch {
          // ignore invalid stored JSON
        }
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'light');
    root.classList.add(theme);
    localStorage.setItem('gp_theme', theme);
  }, [theme]);

  const setTheme = (next: ThemeMode) => setThemeState(next);
  const toggleTheme = () => setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const setRole = (next: UserRole) => {
    setRoleState(next);
    localStorage.setItem('gp_role', next);
  };
  const toggleRole = () => setRole(role === 'client' ? 'freelancer' : 'client');

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    localStorage.setItem('gp_lang', lang);
  };

  const setVoiceSettings = (next: VoiceSettings) => {
    setVoiceSettingsState(next);
    localStorage.setItem('gp_voice', JSON.stringify(next));
  };

  const value: AppContextValue = {
    theme,
    toggleTheme,
    setTheme,
    role,
    setRole,
    toggleRole,
    language,
    setLanguage,
    voiceSettings,
    setVoiceSettings,
    searchQuery,
    setSearchQuery,
    sidebarCollapsed,
    setSidebarCollapsed,
    mobileMenuOpen,
    setMobileMenuOpen,
  };

  return (
    <PollarProvider
      client={{ apiKey: process.env.NEXT_PUBLIC_POLLAR_PUBLISHABLE_KEY || '' }}
    >
      <QueryClientProvider client={queryClient}>
        <AppStateContext.Provider value={value}>
          {children}
          <Toaster
            theme={theme}
            position="bottom-right"
            toastOptions={{
              style: {
                background: theme === 'dark' ? '#171936' : '#FFFFFF',
                border: '1px solid rgba(79, 124, 255, 0.25)',
                color: theme === 'dark' ? '#F8FAFC' : '#0F172A',
                borderRadius: '14px',
              },
            }}
          />
        </AppStateContext.Provider>
      </QueryClientProvider>
    </PollarProvider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppProviders');
  return ctx;
}
