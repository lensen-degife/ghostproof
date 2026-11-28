'use client';

import { useState } from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Key, Plus, Save, Volume2 } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/AppShell';
import { useAppState, type LanguageCode } from '@/components/providers/AppProviders';
import { CopyButton } from '@/components/ui/CopyButton';
import { VerdictPlayer } from '@/components/ui/VerdictPlayer';
import { useUpdateUser, useUser } from '@/hooks/useUser';
import type { UserRole } from '@/types';

export default function SettingsPage() {
  const { theme, setTheme, role, setRole, language, setLanguage, voiceSettings, setVoiceSettings } =
    useAppState();
  const { data: user } = useUser();
  const updateUser = useUpdateUser();

  const [name, setName] = useState(user?.name || 'Elena Vance');
  const [email, setEmail] = useState(user?.email || 'elena@ghostproof.ai');
  const [country, setCountry] = useState(user?.country || 'United States');
  const [apiKeys, setApiKeys] = useState(user?.apiKeys || []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateUser.mutateAsync({ name, email, country, role, language, voiceSettings });
    toast.success('Profile and preferences saved');
  };

  const handleGenerateKey = () => {
    const rand = Math.random().toString(16).slice(2, 6);
    setApiKeys((prev) => [
      {
        id: `key_${Date.now()}`,
        name: `Integration Key #${prev.length + 1}`,
        prefix: `gp_live_${rand}••••••••9f3a`,
        createdAt: new Date().toISOString(),
        lastUsedAt: new Date().toISOString(),
        scopes: ['escrows:read', 'verdicts:read'],
      },
      ...prev,
    ]);
    toast.success('Generated new API key');
  };

  return (
    <AppShell
      title="Profile & Settings"
      subtitle="Configure your escrow profile, wallet, spoken AI voice preferences, theme, and API keys."
    >
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <form onSubmit={handleSaveProfile} className="xl:col-span-7 space-y-5">
          {/* Profile */}
          <div className="gp-panel p-6 space-y-4">
            <h2 className="text-base font-bold">Profile & Role</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-[var(--text-secondary)] block mb-1.5">Display Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-[var(--text-secondary)] block mb-1.5">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-[var(--text-secondary)] block mb-1.5">Country</label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-[var(--text-secondary)] block mb-1.5">Default Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm"
                >
                  <option value="client">Client (Payer)</option>
                  <option value="freelancer">Freelancer (Builder)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Voice Settings */}
          <div className="gp-panel p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold flex items-center gap-2">
                <Volume2 className="h-4 w-4 text-[#4F7CFF]" /> Spoken Verdict Voice Settings
              </h2>
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={voiceSettings.enabled}
                  onChange={(e) =>
                    setVoiceSettings({ ...voiceSettings, enabled: e.target.checked })
                  }
                  className="accent-[#4F7CFF]"
                />
                Voice Enabled
              </label>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-[var(--text-secondary)] block mb-1.5">Voice Persona</label>
                <select
                  value={voiceSettings.voiceId}
                  onChange={(e) =>
                    setVoiceSettings({
                      ...voiceSettings,
                      voiceId: e.target.value,
                      voiceLabel: e.target.options[e.target.selectedIndex].text,
                    })
                  }
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm"
                >
                  <option value="aria-referee">Aria — Authoritative Referee</option>
                  <option value="george-audit">George — Calm Auditor</option>
                  <option value="nova-fast">Nova — Crisp Briefing</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-[var(--text-secondary)] block mb-1.5">
                  Playback Speed ({voiceSettings.speed.toFixed(1)}x)
                </label>
                <input
                  type="range"
                  min={0.75}
                  max={1.5}
                  step={0.05}
                  value={voiceSettings.speed}
                  onChange={(e) =>
                    setVoiceSettings({ ...voiceSettings, speed: Number(e.target.value) })
                  }
                  className="w-full accent-[#4F7CFF] mt-2"
                />
              </div>
            </div>

            <VerdictPlayer
              compact
              label="Voice Output Test"
              transcript="Voice configuration test. Ghost-Proof fail-closed escrow referee is online and ready to audit deliverables."
            />
          </div>

          {/* Appearance & Language */}
          <div className="gp-panel p-6 space-y-4">
            <h2 className="text-base font-bold">Theme & Language</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-[var(--text-secondary)] block mb-1.5">Theme</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setTheme('dark')}
                    className={`flex-1 rounded-xl border py-2 text-xs font-semibold ${
                      theme === 'dark'
                        ? 'border-[#4F7CFF] bg-[#4F7CFF]/15 text-white'
                        : 'border-[var(--border-subtle)]'
                    }`}
                  >
                    Dark Navy (Default)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme('light')}
                    className={`flex-1 rounded-xl border py-2 text-xs font-semibold ${
                      theme === 'light'
                        ? 'border-[#4F7CFF] bg-[#4F7CFF]/15 text-[#4F7CFF]'
                        : 'border-[var(--border-subtle)]'
                    }`}
                  >
                    Light Mode
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs text-[var(--text-secondary)] block mb-1.5">Language</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm"
                >
                  <option value="en">English (EN)</option>
                  <option value="es">Español (ES)</option>
                  <option value="fr">Français (FR)</option>
                  <option value="de">Deutsch (DE)</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="gp-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold"
            >
              <Save className="h-4 w-4" />
              Save Settings
            </button>
          </div>
        </form>

        {/* Wallet & API Keys */}
        <div className="xl:col-span-5 space-y-5">
          <div className="gp-panel p-6 space-y-4">
            <h2 className="text-base font-bold">Connected Wallet</h2>
            <ConnectButton />
          </div>

          <div className="gp-panel p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold flex items-center gap-2">
                <Key className="h-4 w-4 text-[#4F7CFF]" /> API Keys
              </h2>
              <button
                type="button"
                onClick={handleGenerateKey}
                className="inline-flex items-center gap-1 rounded-lg bg-[#4F7CFF]/15 px-2.5 py-1.5 text-xs font-semibold text-[#7BA0FF]"
              >
                <Plus className="h-3.5 w-3.5" /> New Key
              </button>
            </div>
            <div className="space-y-3">
              {apiKeys.map((k) => (
                <div key={k.id} className="gp-panel-elevated p-3.5 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold">{k.name}</p>
                    <p className="text-[11px] font-mono text-[var(--text-muted)] mt-0.5">{k.prefix}</p>
                  </div>
                  <CopyButton value={k.prefix} label="API key prefix copied" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
