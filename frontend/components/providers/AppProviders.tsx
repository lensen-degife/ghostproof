'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PollarProvider } from '@pollar/react';
import '@pollar/react/styles.css';
import { MotionConfig } from 'framer-motion';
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
  commandPaletteOpen: boolean;
  setCommandPaletteOpen: (o: boolean) => void;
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
  const [sidebarCollapsed, setSidebarCollapsedState] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const savedTheme = (localStorage.getItem('gp_theme') as ThemeMode) || 'dark';
      const savedRole = (localStorage.getItem('gp_role') as UserRole) || 'client';
      const savedLang = (localStorage.getItem('gp_lang') as LanguageCode) || 'en';
      const savedVoice = localStorage.getItem('gp_voice');
      const savedCollapsed = localStorage.getItem('gp_sidebar_collapsed') === 'true';

      setThemeState(savedTheme);
      setRoleState(savedRole);
      setLanguageState(savedLang);
      setSidebarCollapsedState(savedCollapsed);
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

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--sidebar-w', sidebarCollapsed ? '76px' : '260px');
  }, [sidebarCollapsed]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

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

  const setSidebarCollapsed = (collapsed: boolean) => {
    setSidebarCollapsedState(collapsed);
    localStorage.setItem('gp_sidebar_collapsed', String(collapsed));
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
    commandPaletteOpen,
    setCommandPaletteOpen,
  };

  return (
    <PollarProvider
      client={{ apiKey: process.env.NEXT_PUBLIC_POLLAR_PUBLISHABLE_KEY || '' }}
    >
      <QueryClientProvider client={queryClient}>
        <MotionConfig reducedMotion="user">
          <AppStateContext.Provider value={value}>
            {children}
            <Toaster
              theme={theme}
              position="bottom-right"
              closeButton
              duration={4000}
              toastOptions={{
                style: {
                  background: theme === 'dark' ? '#121212' : '#FFFFFF',
                  border: '1px solid rgba(123, 234, 90, 0.3)',
                  color: theme === 'dark' ? '#FFFFFF' : '#0A0A0A',
                  borderRadius: '18px',
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
                },
              }}
            />
          </AppStateContext.Provider>
        </MotionConfig>
      </QueryClientProvider>
    </PollarProvider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppProviders');
  return ctx;
}
