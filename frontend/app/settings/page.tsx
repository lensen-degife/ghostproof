'use client';

import { useState } from 'react';
import { WalletButton } from '@pollar/react';
import { Save, Volume2, Wallet } from 'lucide-react';
import { toast } from 'sonner';
import { AppShell } from '@/components/layout/AppShell';
import { useAppState, type LanguageCode } from '@/components/providers/AppProviders';
import { CopyButton } from '@/components/ui/CopyButton';
import { VerdictPlayer } from '@/components/ui/VerdictPlayer';
import { useSolanaWallet } from '@/hooks/useSolanaWallet';
import { useUpdateUser, useUser } from '@/hooks/useUser';
import { isValidSolanaAddress, truncateAddress } from '@/lib/utils';

export default function SettingsPage() {
  const { theme, setTheme, role, setRole, language, setLanguage, voiceSettings, setVoiceSettings } =
    useAppState();
  const { address, isPollarAuthenticated, manualAddress, setManualAddress, openLoginModal } =
    useSolanaWallet();
  const { data: user } = useUser();
  const updateUser = useUpdateUser();

  const [name, setName] = useState(user?.name || 'Solana Devnet Builder');
  const [email, setEmail] = useState(user?.email || '');
  const [country, setCountry] = useState(user?.country || 'Global (Solana Devnet)');
  const [manualInput, setManualInput] = useState(manualAddress);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateUser.mutateAsync({ name, email, country, role, language, voiceSettings });
    toast.success('Preferences saved');
  };

  const handleSaveSolanaAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualInput.trim()) {
      setManualAddress('');
      toast.success('Cleared fallback Solana address');
      return;
    }
    if (!isValidSolanaAddress(manualInput)) {
      toast.error('Invalid Solana Devnet public key');
      return;
    }
    setManualAddress(manualInput);
    toast.success('Saved Solana Devnet fallback key');
  };

  return (
    <AppShell
      title="Profile & Settings"
      subtitle="Manage your Pollar Solana wallet, ElevenLabs/Web Speech voice preferences, theme, and language."
    >
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <form onSubmit={handleSaveProfile} className="xl:col-span-7 space-y-5">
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
                  placeholder="Optional"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-[var(--text-secondary)] block mb-1.5">Region</label>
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
                  onChange={(e) => setRole(e.target.value as 'client' | 'freelancer')}
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-sm"
                >
                  <option value="client">Client (Payer)</option>
                  <option value="freelancer">Freelancer (Builder)</option>
                </select>
              </div>
            </div>
          </div>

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
                <label className="text-xs text-[var(--text-secondary)] block mb-1.5">Voice Mode</label>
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
                  <option value="elevenlabs-aria">ElevenLabs Referee Voice (Primary)</option>
                  <option value="webspeech-fallback">Browser Web Speech Fallback</option>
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
              transcript="Voice configuration test. GhostProof Solana Devnet AI referee is online and ready."
            />
          </div>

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
              Save Preferences
            </button>
          </div>
        </form>

        <div className="xl:col-span-5 space-y-5">
          <div className="gp-panel p-6 space-y-4">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Wallet className="h-4 w-4 text-[#4F7CFF]" /> Pollar Solana Wallet
            </h2>
            {isPollarAuthenticated ? (
              <WalletButton />
            ) : (
              <button
                type="button"
                onClick={openLoginModal}
                className="gp-btn-primary rounded-xl px-4 py-2.5 text-xs font-bold"
              >
                Connect with Pollar
              </button>
            )}
            {address && (
              <div className="gp-panel-elevated p-3 flex items-center justify-between text-xs font-mono">
                <span>{truncateAddress(address, 8, 6)}</span>
                <CopyButton value={address} label="Solana address copied" />
              </div>
            )}
          </div>

          <form onSubmit={handleSaveSolanaAddress} className="gp-panel p-6 space-y-3">
            <h2 className="text-base font-bold">Judge / Demo Solana Pubkey Fallback</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Used automatically in bounty and submission forms if you are not signed into Pollar.
            </p>
            <input
              type="text"
              value={manualInput}
              onChange={(e) => setManualInput(e.target.value)}
              placeholder="Base58 Solana Devnet public key"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2 text-xs font-mono"
            />
            <button
              type="submit"
              className="rounded-xl border border-[#4F7CFF]/35 bg-[#4F7CFF]/15 px-4 py-2 text-xs font-semibold text-[#7BA0FF]"
            >
              Save Fallback Key
            </button>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
