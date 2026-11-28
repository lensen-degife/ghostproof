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
import { LANGUAGE_META, SUPPORTED_LANGUAGES } from '@/lib/i18n';
import { isValidSolanaAddress, truncateAddress } from '@/lib/utils';

export default function SettingsPage() {
  const { theme, setTheme, role, setRole, language, setLanguage, t, voiceSettings, setVoiceSettings } =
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
      title={t.pages.settingsTitle}
      subtitle={t.pages.settingsSubtitle}
    >
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <form onSubmit={handleSaveProfile} className="xl:col-span-7 space-y-5">
          <div className="gp-panel p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold">{t.settings.profileTitle}</h2>
              <span className="text-[11px] text-[var(--text-muted)]">
                Saved locally in browser · UI workspace role only
              </span>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-[var(--text-secondary)] block mb-1.5">{t.settings.displayName}</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="gp-input w-full px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-[var(--text-secondary)] block mb-1.5">{t.settings.email}</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Optional"
                  className="gp-input w-full px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-[var(--text-secondary)] block mb-1.5">{t.settings.region}</label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="gp-input w-full px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-[var(--text-secondary)] block mb-1.5">{t.settings.defaultRole}</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as 'client' | 'freelancer')}
                  className="gp-input w-full px-3.5 py-2.5 text-sm"
                >
                  <option value="client">{t.nav.client}</option>
                  <option value="freelancer">{t.nav.freelancer}</option>
                </select>
              </div>
            </div>
          </div>

          <div className="gp-panel p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold flex items-center gap-2">
                <Volume2 className="h-4 w-4 text-[#16D94B]" /> {t.settings.voiceTitle}
              </h2>
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={voiceSettings.enabled}
                  onChange={(e) =>
                    setVoiceSettings({ ...voiceSettings, enabled: e.target.checked })
                  }
                  className="accent-[#16D94B]"
                />
                {t.settings.voiceEnabled}
              </label>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-[var(--text-secondary)] block mb-1.5">{t.settings.voiceMode}</label>
                <select
                  value={voiceSettings.voiceId}
                  onChange={(e) =>
                    setVoiceSettings({
                      ...voiceSettings,
                      voiceId: e.target.value,
                      voiceLabel: e.target.options[e.target.selectedIndex].text,
                    })
                  }
                  className="gp-input w-full px-3.5 py-2.5 text-sm"
                >
                  <option value="elevenlabs-aria">ElevenLabs Referee Voice (Primary)</option>
                  <option value="webspeech-fallback">Browser Web Speech Fallback</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-[var(--text-secondary)] block mb-1.5">
                  {t.settings.playbackSpeed} ({voiceSettings.speed.toFixed(1)}x)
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
                  className="w-full accent-[#16D94B] mt-2"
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
            <h2 className="text-base font-bold">{t.settings.themeLanguageTitle}</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-[var(--text-secondary)] block mb-1.5">{t.settings.theme}</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setTheme('dark')}
                    className={`flex-1 rounded-full border py-2 text-xs font-semibold transition-colors ${
                      theme === 'dark'
                        ? 'border-[#16D94B] bg-[#181818] text-[#16D94B]'
                        : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {t.settings.darkMode}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme('light')}
                    className={`flex-1 rounded-full border py-2 text-xs font-semibold transition-colors ${
                      theme === 'light'
                        ? 'border-[#16D94B] bg-[#16D94B]/15 text-[var(--text-primary)]'
                        : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {t.settings.lightMode}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs text-[var(--text-secondary)] block mb-1.5">{t.settings.language}</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                  className="gp-input w-full px-3.5 py-2.5 text-sm"
                >
                  {SUPPORTED_LANGUAGES.map((code) => {
                    const meta = LANGUAGE_META[code];
                    const label =
                      meta.name === meta.nativeName
                        ? `${meta.flag} ${meta.nativeName} (${meta.code})`
                        : `${meta.flag} ${meta.nativeName} — ${meta.name} (${meta.code})`;
                    return (
                      <option key={code} value={code}>
                        {label}
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="gp-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold"
            >
              <Save className="h-4 w-4" />
              {t.settings.savePreferences}
            </button>
          </div>
        </form>

        <div className="xl:col-span-5 space-y-5">
          <div className="gp-panel p-6 space-y-4">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Wallet className="h-4 w-4 text-[#16D94B]" /> {t.settings.pollarWallet}
            </h2>
            {isPollarAuthenticated ? (
              <WalletButton />
            ) : (
              <button
                type="button"
                onClick={openLoginModal}
                className="gp-btn-primary px-5 py-2.5 text-xs font-bold"
              >
                {t.topbar.connectWallet}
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
            <h2 className="text-base font-bold">{t.settings.fallbackTitle}</h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Used automatically in bounty and submission forms if you are not signed into Pollar.
            </p>
            <input
              type="text"
              value={manualInput}
              onChange={(e) => setManualInput(e.target.value)}
              placeholder="Base58 Solana Devnet public key"
              className="gp-input w-full px-3.5 py-2.5 text-xs font-mono"
            />
            <button
              type="submit"
              className="gp-btn-secondary px-4 py-2 text-xs font-semibold text-[#16D94B]"
            >
              {t.settings.saveFallbackKey}
            </button>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
