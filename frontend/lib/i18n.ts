export type SupportedLanguage =
  | 'en'
  | 'am'
  | 'pcm'
  | 'yo'
  | 'ha'
  | 'ig'
  | 'tw'
  | 'es'
  | 'fr'
  | 'de';

export const SUPPORTED_LANGUAGES: SupportedLanguage[] = [
  'en',
  'am',
  'pcm',
  'yo',
  'ha',
  'ig',
  'tw',
  'es',
  'fr',
  'de',
];

export const LANGUAGE_META: Record<
  SupportedLanguage,
  { flag: string; code: string; name: string; nativeName: string; bcp47: string }
> = {
  en: { flag: '🇬🇧', code: 'EN', name: 'English', nativeName: 'English', bcp47: 'en-US' },
  am: { flag: '🇪🇹', code: 'AM', name: 'Amharic', nativeName: 'አማርኛ', bcp47: 'am-ET' },
  pcm: {
    flag: '🇳🇬',
    code: 'PCM',
    name: 'Nigerian Pidgin',
    nativeName: 'Naijá Pidgin',
    bcp47: 'en-NG',
  },
  yo: { flag: '🇳🇬', code: 'YO', name: 'Yorùbá', nativeName: 'Yorùbá', bcp47: 'yo-NG' },
  ha: { flag: '🇳🇬', code: 'HA', name: 'Hausa', nativeName: 'Hausa', bcp47: 'ha-NG' },
  ig: { flag: '🇳🇬', code: 'IG', name: 'Igbo', nativeName: 'Igbo', bcp47: 'ig-NG' },
  tw: { flag: '🇬🇭', code: 'TW', name: 'Twi (Ghana)', nativeName: 'Twi / Akan', bcp47: 'ak-GH' },
  es: { flag: '🇪🇸', code: 'ES', name: 'Spanish', nativeName: 'Español', bcp47: 'es-ES' },
  fr: { flag: '🇫🇷', code: 'FR', name: 'French', nativeName: 'Français', bcp47: 'fr-FR' },
  de: { flag: '🇩🇪', code: 'DE', name: 'German', nativeName: 'Deutsch', bcp47: 'de-DE' },
};

export function isSupportedLanguage(value: string | null): value is SupportedLanguage {
  return value !== null && Object.prototype.hasOwnProperty.call(LANGUAGE_META, value);
}

export interface Translations {
  nav: {
    pages: string;
    aiReferee: string;
    support: string;
    dashboard: string;
    escrows: string;
    createEscrow: string;
    submitWork: string;
    walletPay: string;
    refereeCenter: string;
    persistence: string;
    disputes: string;
    auditLog: string;
    notifications: string;
    settings: string;
    helpDocs: string;
    homeTab: string;
    submitTab: string;
    walletTab: string;
    client: string;
    freelancer: string;
    failClosedGuard: string;
    guardDesc: string;
    viewPublicOverview: string;
  };
  topbar: {
    searchPlaceholder: string;
    connectWallet: string;
    connecting: string;
    apiOnline: string;
    apiOffline: string;
    checkingApi: string;
    mockMode: string;
    liveAlerts: string;
    markAllRead: string;
    viewAllAlerts: string;
    noAlerts: string;
  };
  landing: {
    whyGhostProof: string;
    howItWorks: string;
    spokenVerdicts: string;
    liveApp: string;
    signIn: string;
    openApp: string;
    heroBadge: string;
    heroTitleBefore: string;
    heroTitleHighlight: string;
    heroTitleAfter: string;
    heroSubtitle: string;
    chooseRoleCta: string;
    twoStepAtomic: string;
    splitHeadline: string;
    problemsTitle: string;
    workflowTitle: string;
    voiceDemoTitle: string;
    borderlessTitle: string;
    createEscrowBtn: string;
  };
  pages: {
    dashboardTitle: string;
    dashboardSubtitle: string;
    newSolanaEscrow: string;
    submitDeliverable: string;
    lockedInEscrow: string;
    totalBounties: string;
    releasedPayouts: string;
    blockedPending: string;
    totalVolume: string;
    bountyDistribution: string;
    allEscrows: string;
    verifyUnlockTitle: string;
    runLiveVerification: string;
    recentActivity: string;
    fullPayoutHistory: string;
    recentSpokenVerdicts: string;
    quickEscrow: string;
    auditStream: string;
    viewAll: string;
    escrowsTitle: string;
    escrowsSubtitle: string;
    createEscrowTitle: string;
    createEscrowSubtitle: string;
    submitTitle: string;
    submitSubtitle: string;
    refereeTitle: string;
    refereeSubtitle: string;
    persistenceTitle: string;
    persistenceSubtitle: string;
    walletTitle: string;
    walletSubtitle: string;
    disputesTitle: string;
    disputesSubtitle: string;
    auditTitle: string;
    auditSubtitle: string;
    notificationsTitle: string;
    notificationsSubtitle: string;
    settingsTitle: string;
    settingsSubtitle: string;
    supportTitle: string;
    supportSubtitle: string;
    connectTitle: string;
    connectSubtitle: string;
    backToHome: string;
  };
  settings: {
    profileTitle: string;
    displayName: string;
    email: string;
    region: string;
    defaultRole: string;
    voiceTitle: string;
    voiceEnabled: string;
    voiceMode: string;
    playbackSpeed: string;
    themeLanguageTitle: string;
    theme: string;
    darkMode: string;
    lightMode: string;
    language: string;
    savePreferences: string;
    pollarWallet: string;
    fallbackTitle: string;
    saveFallbackKey: string;
  };
}

const EN: Translations = {
  nav: {
    pages: 'PAGES',
    aiReferee: 'AI REFEREE',
    support: 'SUPPORT',
    dashboard: 'Dashboard',
    escrows: 'Escrows',
    createEscrow: 'Create Escrow',
    submitWork: 'Submit Work',
    walletPay: 'Wallet & Pay',
    refereeCenter: 'Referee Center',
    persistence: 'Persistence',
    disputes: 'Disputes',
    auditLog: 'Audit Log',
    notifications: 'Notifications',
    settings: 'Settings',
    helpDocs: 'Help & Docs',
    homeTab: 'Home',
    submitTab: 'Submit',
    walletTab: 'Wallet',
    client: 'Client',
    freelancer: 'Freelancer',
    failClosedGuard: 'Fail-Closed Guard',
    guardDesc: '5-layer guard keeps 100% of SOL safe.',
    viewPublicOverview: 'View public overview →',
  },
  topbar: {
    searchPlaceholder: 'Search anything...',
    connectWallet: 'Connect Wallet',
    connecting: 'Connecting...',
    apiOnline: 'API Online',
    apiOffline: 'API Offline',
    checkingApi: 'Checking API',
    mockMode: 'Mock Mode',
    liveAlerts: 'Live Referee Alerts',
    markAllRead: 'Mark all read',
    viewAllAlerts: 'View all alerts →',
    noAlerts: 'No alerts yet.',
  },
  landing: {
    whyGhostProof: 'Why GhostProof',
    howItWorks: 'How It Works',
    spokenVerdicts: 'Spoken Verdicts',
    liveApp: 'Live App',
    signIn: 'Sign In',
    openApp: 'Open App',
    heroBadge: 'Live on Solana Devnet · Pollar + Firecrawl + ElevenLabs',
    heroTitleBefore: 'Verified work. Locked funds. ',
    heroTitleHighlight: 'Spoken verdicts.',
    heroTitleAfter: ' No ghosts.',
    heroSubtitle:
      'GhostProof locks freelance escrow on Solana Devnet, verifies live deliverables with a 5-layer prompt-injection-resistant AI referee, speaks every audit aloud via ElevenLabs, and unlocks the final 50% only after persistence checks pass.',
    chooseRoleCta: 'Choose Role & Demo App',
    twoStepAtomic: 'Two-Step Atomic Release',
    splitHeadline: '50% On Verify · 50% Persistent',
    problemsTitle: 'Built to Stop Freelance Ghosting & AI Gaming',
    workflowTitle: 'How GhostProof Works in 4 Steps',
    voiceDemoTitle: 'Hear Every Referee Audit Aloud',
    borderlessTitle: 'Pay Any Freelancer, Zero Borders',
    createEscrowBtn: 'Create Solana Escrow',
  },
  pages: {
    dashboardTitle: 'Dashboard',
    dashboardSubtitle: 'Live Solana Devnet escrow overview, AI referee verdicts, and ElevenLabs voice audits',
    newSolanaEscrow: 'New Solana Escrow',
    submitDeliverable: 'Submit Deliverable',
    lockedInEscrow: 'Locked in Escrow',
    totalBounties: 'Total Bounties',
    releasedPayouts: 'Released Payouts',
    blockedPending: 'Blocked / Pending',
    totalVolume: 'Total Escrow Volume',
    bountyDistribution: 'Bounty Distribution',
    allEscrows: 'All Escrows',
    verifyUnlockTitle: 'Verify Deliverables & Unlock Escrow',
    runLiveVerification: 'Run Live Verification',
    recentActivity: 'Recent Escrow Activity & Payouts',
    fullPayoutHistory: 'Full Payout History →',
    recentSpokenVerdicts: 'Recent Spoken Verdicts',
    quickEscrow: 'Quick Escrow',
    auditStream: 'Audit Stream',
    viewAll: 'View All →',
    escrowsTitle: 'Solana Escrows',
    escrowsSubtitle: 'Live bounties and verification vaults stored in Supabase and settled on Solana Devnet.',
    createEscrowTitle: 'Create Solana Escrow',
    createEscrowSubtitle: 'Define testable rubric criteria, persistence window, and optional on-chain funding proof.',
    submitTitle: 'Submit & Verify Deliverable',
    submitSubtitle:
      'Run Firecrawl live scraping, 5-layer anti-injection defense, anti-cloaking, quarantined Gemini rubric checks, ElevenLabs voice audit, and Tranche 1 SOL payout.',
    refereeTitle: 'Referee & Verification Center',
    refereeSubtitle: 'Inspect the 5-layer defense matrix, quarantined rubric breakdown, ElevenLabs voice verdict, and on-chain SPL Memo proof.',
    persistenceTitle: 'Persistence Monitor',
    persistenceSubtitle: 'Content fingerprinting, anti-cloaking verification, and atomic double-spend locked Tranche 2 payouts.',
    walletTitle: 'Solana Devnet Wallet & Payouts',
    walletSubtitle: 'Live Pollar Solana wallet, escrow vault reserve, USD/ETB conversion, and cryptographic SPL Memo receipts.',
    disputesTitle: 'Disputes, Appeals & Security Blocks',
    disputesSubtitle: 'Submit an appeal re-audit after fixing a rejected site, or inspect permanently frozen prompt-injection blocks.',
    auditTitle: 'Audit Log',
    auditSubtitle: 'Cryptographic and spoken audit log of every AI referee check, injection block, and payout.',
    notificationsTitle: 'Notifications',
    notificationsSubtitle: 'Live alerts derived from Supabase submission verdicts, prompt-injection blocks, and Solana Devnet payouts.',
    settingsTitle: 'Profile & Settings',
    settingsSubtitle: 'Manage your Pollar Solana wallet, ElevenLabs/Web Speech voice preferences, theme, and language.',
    supportTitle: 'Help & Documentation',
    supportSubtitle: 'Architecture overview for GhostProof on Solana Devnet (Pollar + Firecrawl + Gemini + ElevenLabs + Supabase).',
    connectTitle: 'Connect Solana Wallet & Choose Role',
    connectSubtitle: 'Sign in with Pollar (Google social wallet or Solana wallet) or paste a Solana Devnet public key.',
    backToHome: '← Back to home',
  },
  settings: {
    profileTitle: 'Profile & Role (Browser Local)',
    displayName: 'Display Name',
    email: 'Email',
    region: 'Region',
    defaultRole: 'Default Role',
    voiceTitle: 'Spoken Verdict Voice Settings',
    voiceEnabled: 'Voice Enabled',
    voiceMode: 'Voice Mode',
    playbackSpeed: 'Playback Speed',
    themeLanguageTitle: 'Theme & Language',
    theme: 'Theme',
    darkMode: 'Matte Dark (Default)',
    lightMode: 'Light Mode',
    language: 'Language',
    savePreferences: 'Save Preferences',
    pollarWallet: 'Pollar Solana Wallet',
    fallbackTitle: 'Judge / Demo Solana Pubkey Fallback',
    saveFallbackKey: 'Save Fallback Key',
  },
};

const AM: Translations = {
  nav: {
    pages: 'ገጾች',
    aiReferee: 'AI ዳኛ',
    support: 'ድጋፍ',
    dashboard: 'ዳሽቦርድ',
    escrows: 'ኤስክሮዎች',
    createEscrow: 'ኤስክሮ ፍጠር',
    submitWork: 'ሥራ አስገባ',
    walletPay: 'ዋሌት እና ክፍያ',
    refereeCenter: 'የዳኛ ማዕከል',
    persistence: 'ቀጣይነት ክትትል',
    disputes: 'አቤቱታዎች',
    auditLog: 'የኦዲት መዝገብ',
    notifications: 'ማሳወቂያዎች',
    settings: 'ቅንብሮች',
    helpDocs: 'እገዛ እና ሰነድ',
    homeTab: 'ዋና',
    submitTab: 'አስገባ',
    walletTab: 'ዋሌት',
    client: 'ደንበኛ',
    freelancer: 'ፍሪላንሰር',
    failClosedGuard: 'ደህንነት መቆለፊያ',
    guardDesc: 'ባለ 5-ንብርብር ጥበቃ SOLን 100% ይጠብቃል።',
    viewPublicOverview: 'የህዝብ ገጽ ይመልከቱ →',
  },
  topbar: {
    searchPlaceholder: 'ማንኛውንም ነገር ይፈልጉ...',
    connectWallet: 'ዋሌት ያገናኙ',
    connecting: 'በማገናኘት ላይ...',
    apiOnline: 'API ክፍት ነው',
    apiOffline: 'API ጠፍቷል',
    checkingApi: 'API በመፈተሽ ላይ',
    mockMode: 'ማሳያ ሁነታ',
    liveAlerts: 'የዳኛ ማሳወቂያዎች',
    markAllRead: 'ሁሉንም አንብቤያለሁ',
    viewAllAlerts: 'ሁሉንም ማሳወቂያዎች ይመልከቱ →',
    noAlerts: 'እስካሁን ማሳወቂያ የለም።',
  },
  landing: {
    whyGhostProof: 'ለምን GhostProof',
    howItWorks: 'እንዴት ይሰራል',
    spokenVerdicts: 'የድምፅ ውሳኔዎች',
    liveApp: 'መተግበሪያ',
    signIn: 'ግባ',
    openApp: 'መተግበሪያ ክፈት',
    heroBadge: 'በ Solana Devnet ላይ · Pollar + Firecrawl + ElevenLabs',
    heroTitleBefore: 'የተረጋገጠ ሥራ። የተቆለፈ ገንዘብ። ',
    heroTitleHighlight: 'የሚናገሩ ውሳኔዎች።',
    heroTitleAfter: ' ማጭበርበር የለም።',
    heroSubtitle:
      'GhostProof የፍሪላንስ ክፍያን በ Solana Devnet ላይ ያስቀምጣል፣ ሥራውን በ 5-ንብርብር AI ዳኛ ያረጋግጣል፣ ውሳኔውን በ ElevenLabs ድምፅ ያነባል፣ እና የመጨረሻውን 50% ድረ-ገጹ ሲቆይ ብቻ ይለቃል።',
    chooseRoleCta: 'ሚና ይምረጡ እና ይሞክሩ',
    twoStepAtomic: 'ባለ ሁለት ደረጃ ክፍያ',
    splitHeadline: '50% ሲረጋገጥ · 50% ሲቆይ',
    problemsTitle: 'መጥፋትን እና የ AI ማጭበርበርን ለማስቆም የተገነባ',
    workflowTitle: 'GhostProof በ 4 ደረጃዎች እንዴት እንደሚሰራ',
    voiceDemoTitle: 'እያንዳንዱን የዳኛ ውሳኔ በድምፅ ያዳምጡ',
    borderlessTitle: 'ድንበር የለሽ የሶላና ክፍያ በዓለም ዙሪያ',
    createEscrowBtn: 'አዲስ Solana ኤስክሮ ፍጠር',
  },
  pages: {
    dashboardTitle: 'ዳሽቦርድ',
    dashboardSubtitle: 'የቀጥታ Solana Devnet ኤስክሮ ማጠቃለያ፣ የ AI ዳኛ ውሳኔዎች እና የድምፅ ኦዲት',
    newSolanaEscrow: 'አዲስ ኤስክሮ',
    submitDeliverable: 'ሥራ አስገባ',
    lockedInEscrow: 'በኤስክሮ የተቆለፈ',
    totalBounties: 'ጠቅላላ ፕሮጀክቶች',
    releasedPayouts: 'የተለቀቁ ክፍያዎች',
    blockedPending: 'የታገዱ / በመጠባበቅ ላይ',
    totalVolume: 'ጠቅላላ የኤስክሮ መጠን',
    bountyDistribution: 'የፕሮጀክቶች ስርጭት',
    allEscrows: 'ሁሉም ኤስክሮዎች',
    verifyUnlockTitle: 'ሥራውን ያረጋግጡ እና ክፍያ ይልቀቁ',
    runLiveVerification: 'የቀጥታ ማረጋገጫ አስጀምር',
    recentActivity: 'የቅርብ ጊዜ ኤስክሮዎች እና ክፍያዎች',
    fullPayoutHistory: 'ሙሉ የክፍያ ታሪክ →',
    recentSpokenVerdicts: 'የቅርብ ጊዜ የድምፅ ውሳኔዎች',
    quickEscrow: 'ፈጣን ኤስክሮ',
    auditStream: 'የኦዲት ፍሰት',
    viewAll: 'ሁሉንም ይመልከቱ →',
    escrowsTitle: 'Solana ኤስክሮዎች',
    escrowsSubtitle: 'በ Supabase የተመዘገቡ እና በ Solana Devnet የሚከፈሉ ፕሮጀክቶች።',
    createEscrowTitle: 'Solana ኤስክሮ ፍጠር',
    createEscrowSubtitle: 'የማረጋገጫ መስፈርቶችን፣ የቆይታ ጊዜን እና የክፍያ መጠንን ይወስኑ።',
    submitTitle: 'ሥራ አስገባ እና አረጋግጥ',
    submitSubtitle: 'በ Firecrawl ቅኝት፣ ባለ 5-ንብርብር ጥበቃ፣ Gemini ፍተሻ እና የ Tranche 1 SOL ክፍያ ያካሂዱ።',
    refereeTitle: 'የ AI ዳኛ እና ማረጋገጫ ማዕከል',
    refereeSubtitle: 'የ 5-ንብርብር ጥበቃ ሰንጠረዥን፣ የውሳኔ መስፈርቶችን እና የ SPL Memo ማረጋገጫን ይመልከቱ።',
    persistenceTitle: 'የቀጣይነት ክትትል',
    persistenceSubtitle: 'የይዘት አሻራ (SHA-256) እና ባለ ሁለት-ደረጃ Tranche 2 ክፍያ ክትትል።',
    walletTitle: 'Solana Devnet ዋሌት እና ክፍያዎች',
    walletSubtitle: 'የ Pollar ዋሌት ቀሪ ሂሳብ፣ የ USD/ETB ግምት እና የ Solana Explorer ማስረጃዎች።',
    disputesTitle: 'አቤቱታዎች እና የደህንነት እገዳዎች',
    disputesSubtitle: 'ድረ-ገጽዎን ካስተካከሉ በኋላ ዳግም ምርመራ ይጠይቁ ወይም የታገዱ ሙከራዎችን ይመልከቱ።',
    auditTitle: 'የኦዲት መዝገብ',
    auditSubtitle: 'የእያንዳንዱ AI ዳኛ ፍተሻ፣ እገዳ እና ክፍያ ታሪካዊ መዝገብ።',
    notificationsTitle: 'ማሳወቂያዎች',
    notificationsSubtitle: 'ከውሳኔዎች፣ ከደህንነት እገዳዎች እና ከክፍያዎች የተገኙ ማሳወቂያዎች።',
    settingsTitle: 'መገለጫ እና ቅንብሮች',
    settingsSubtitle: 'የ Pollar ዋሌት፣ የድምፅ ውሳኔ፣ ገጽታ እና ቋንቋ ቅንብሮችን ያስተካክሉ።',
    supportTitle: 'እገዛ እና ሰነድ',
    supportSubtitle: 'የ GhostProof አርክቴክቸር እና የ Solana Devnet API መረጃ።',
    connectTitle: 'የ Solana ዋሌት ያገናኙ እና ሚና ይምረጡ',
    connectSubtitle: 'በ Pollar (Google ወይም Solana ዋሌት) ይግቡ ወይም የ Solana Devnet አድራሻ ያስገቡ።',
    backToHome: '← ወደ ዋናው ገጽ ተመለስ',
  },
  settings: {
    profileTitle: 'መገለጫ እና ሚና (በብራውዘር የተቀመጠ)',
    displayName: 'መጠሪያ ስም',
    email: 'ኢሜይል',
    region: 'አካባቢ / ክልል',
    defaultRole: 'ዋና ሚና',
    voiceTitle: 'የድምፅ ውሳኔ ቅንብሮች',
    voiceEnabled: 'ድምፅ ክፍት ነው',
    voiceMode: 'የድምፅ ምንጭ',
    playbackSpeed: 'የንባብ ፍጥነት',
    themeLanguageTitle: 'ገጽታ እና ቋንቋ',
    theme: 'ገጽታ',
    darkMode: 'ጨለማ ሁነታ (ነባሪ)',
    lightMode: 'ብሩህ ሁነታ',
    language: 'ቋንቋ',
    savePreferences: 'ቅንብሮችን አስቀምጥ',
    pollarWallet: 'Pollar Solana ዋሌት',
    fallbackTitle: 'ለሙከራ የ Solana ቁልፍ ማስቀመጫ',
    saveFallbackKey: 'ቁልፍ አስቀምጥ',
  },
};

const ES: Translations = {
  ...EN,
  nav: {
    ...EN.nav,
    pages: 'PÁGINAS',
    aiReferee: 'ÁRBITRO AI',
    support: 'SOPORTE',
    dashboard: 'Panel',
    escrows: 'Fideicomisos',
    createEscrow: 'Crear Escrow',
    submitWork: 'Enviar Entrega',
    walletPay: 'Billetera y Pagos',
    refereeCenter: 'Centro Árbitro',
    persistence: 'Persistencia',
    disputes: 'Disputas',
    auditLog: 'Registro Audit',
    notifications: 'Alertas',
    settings: 'Ajustes',
    helpDocs: 'Ayuda y Docs',
    homeTab: 'Inicio',
    submitTab: 'Enviar',
    walletTab: 'Billetera',
    client: 'Cliente',
    freelancer: 'Freelancer',
    failClosedGuard: 'Guardia Fail-Closed',
    guardDesc: 'Escudo de 5 capas protege el 100% del SOL.',
    viewPublicOverview: 'Ver resumen público →',
  },
  topbar: {
    ...EN.topbar,
    searchPlaceholder: 'Buscar cualquier cosa...',
    connectWallet: 'Conectar Billetera',
    connecting: 'Conectando...',
    apiOnline: 'API En Línea',
    apiOffline: 'API Caída',
    liveAlerts: 'Alertas del Árbitro',
    markAllRead: 'Marcar todo leído',
    viewAllAlerts: 'Ver todas las alertas →',
  },
  landing: {
    ...EN.landing,
    whyGhostProof: 'Por qué GhostProof',
    howItWorks: 'Cómo Funciona',
    spokenVerdicts: 'Veredictos',
    liveApp: 'App en Vivo',
    signIn: 'Ingresar',
    openApp: 'Abrir App',
    heroTitleBefore: 'Trabajo verificado. Fondos bloqueados. ',
    heroTitleHighlight: 'Veredictos hablados.',
    heroTitleAfter: ' Sin fantasmas.',
    createEscrowBtn: 'Crear Escrow Solana',
  },
  pages: {
    ...EN.pages,
    dashboardTitle: 'Panel Principal',
    escrowsTitle: 'Escrows en Solana',
    createEscrowTitle: 'Crear Escrow en Solana',
    submitTitle: 'Enviar y Verificar Entrega',
    refereeTitle: 'Centro de Verificación y Árbitro',
    persistenceTitle: 'Monitor de Persistencia',
    walletTitle: 'Billetera y Pagos Solana Devnet',
    disputesTitle: 'Disputas, Apelaciones y Bloqueos',
    auditTitle: 'Registro de Auditoría',
    notificationsTitle: 'Notificaciones',
    settingsTitle: 'Perfil y Ajustes',
    supportTitle: 'Ayuda y Documentación',
    connectTitle: 'Conectar Billetera Solana y Rol',
  },
  settings: {
    ...EN.settings,
    profileTitle: 'Perfil y Rol (Local)',
    displayName: 'Nombre',
    region: 'Región',
    defaultRole: 'Rol Predeterminado',
    voiceTitle: 'Ajustes de Voz del Árbitro',
    themeLanguageTitle: 'Tema e Idioma',
    language: 'Idioma',
    savePreferences: 'Guardar Preferencias',
  },
};

const FR: Translations = {
  ...EN,
  nav: {
    ...EN.nav,
    pages: 'PAGES',
    aiReferee: 'ARBITRE IA',
    support: 'SUPPORT',
    dashboard: 'Tableau de bord',
    escrows: 'Séquestres',
    createEscrow: 'Créer Escrow',
    submitWork: 'Soumettre',
    walletPay: 'Portefeuille',
    refereeCenter: 'Centre Arbitre',
    persistence: 'Persistance',
    disputes: 'Litiges',
    auditLog: 'Journal d’audit',
    notifications: 'Alertes',
    settings: 'Paramètres',
    helpDocs: 'Aide & Docs',
    homeTab: 'Accueil',
    submitTab: 'Soumettre',
    walletTab: 'Wallet',
    client: 'Client',
    freelancer: 'Freelance',
    viewPublicOverview: 'Voir l’aperçu public →',
  },
  topbar: {
    ...EN.topbar,
    searchPlaceholder: 'Rechercher...',
    connectWallet: 'Connecter Wallet',
    connecting: 'Connexion...',
    apiOnline: 'API En Ligne',
    apiOffline: 'API Hors Ligne',
    markAllRead: 'Tout marquer lu',
    viewAllAlerts: 'Voir toutes les alertes →',
  },
  landing: {
    ...EN.landing,
    whyGhostProof: 'Pourquoi GhostProof',
    howItWorks: 'Fonctionnement',
    spokenVerdicts: 'Verdicts Vocaux',
    liveApp: 'Application',
    signIn: 'Connexion',
    openApp: 'Ouvrir l’App',
    heroTitleBefore: 'Travail vérifié. Fonds bloqués. ',
    heroTitleHighlight: 'Verdicts vocaux.',
    heroTitleAfter: ' Zéro fantôme.',
    createEscrowBtn: 'Créer un Escrow Solana',
  },
  pages: {
    ...EN.pages,
    dashboardTitle: 'Tableau de bord',
    escrowsTitle: 'Séquestres Solana',
    createEscrowTitle: 'Créer un Séquestre Solana',
    submitTitle: 'Soumettre et Vérifier',
    refereeTitle: 'Centre de Vérification IA',
    persistenceTitle: 'Moniteur de Persistance',
    walletTitle: 'Portefeuille & Paiements Solana',
    disputesTitle: 'Litiges & Appels',
    auditTitle: 'Journal d’Audit',
    notificationsTitle: 'Notifications',
    settingsTitle: 'Profil & Paramètres',
    supportTitle: 'Aide & Documentation',
    connectTitle: 'Connecter Wallet & Rôle',
  },
  settings: {
    ...EN.settings,
    profileTitle: 'Profil & Rôle (Local)',
    displayName: 'Nom affiché',
    region: 'Région',
    defaultRole: 'Rôle par défaut',
    themeLanguageTitle: 'Thème & Langue',
    language: 'Langue',
    savePreferences: 'Enregistrer',
  },
};

const DE: Translations = {
  ...EN,
  nav: {
    ...EN.nav,
    pages: 'SEITEN',
    aiReferee: 'KI-SCHIEDSRICHTER',
    support: 'HILFE',
    dashboard: 'Übersicht',
    escrows: 'Treuhandkonten',
    createEscrow: 'Escrow erstellen',
    submitWork: 'Einreichen',
    walletPay: 'Wallet & Zahlung',
    refereeCenter: 'Prüfzentrum',
    persistence: 'Persistenz',
    disputes: 'Streitfälle',
    auditLog: 'Audit-Protokoll',
    notifications: 'Mitteilungen',
    settings: 'Einstellungen',
    helpDocs: 'Hilfe & Doku',
    homeTab: 'Start',
    submitTab: 'Einreichen',
    walletTab: 'Wallet',
    client: 'Auftraggeber',
    freelancer: 'Freelancer',
    viewPublicOverview: 'Öffentliche Übersicht →',
  },
  topbar: {
    ...EN.topbar,
    searchPlaceholder: 'Suche...',
    connectWallet: 'Wallet verbinden',
    connecting: 'Verbinde...',
    apiOnline: 'API Online',
    apiOffline: 'API Offline',
    markAllRead: 'Alle gelesen',
    viewAllAlerts: 'Alle Mitteilungen →',
  },
  landing: {
    ...EN.landing,
    whyGhostProof: 'Warum GhostProof',
    howItWorks: 'Ablauf',
    spokenVerdicts: 'Sprachurteile',
    liveApp: 'Live-App',
    signIn: 'Anmelden',
    openApp: 'App öffnen',
    heroTitleBefore: 'Geprüfte Arbeit. Gesicherte Gelder. ',
    heroTitleHighlight: 'Gesprochene Urteile.',
    heroTitleAfter: ' Keine Ghosts.',
    createEscrowBtn: 'Solana Escrow erstellen',
  },
  pages: {
    ...EN.pages,
    dashboardTitle: 'Übersicht',
    escrowsTitle: 'Solana Escrows',
    createEscrowTitle: 'Solana Escrow erstellen',
    submitTitle: 'Ergebnis einreichen & prüfen',
    refereeTitle: 'KI-Schiedsrichterzentrum',
    persistenceTitle: 'Persistenz-Monitor',
    walletTitle: 'Solana Devnet Wallet & Auszahlungen',
    disputesTitle: 'Streitfälle & Einsprüche',
    auditTitle: 'Audit-Protokoll',
    notificationsTitle: 'Benachrichtigungen',
    settingsTitle: 'Profil & Einstellungen',
    supportTitle: 'Hilfe & Dokumentation',
    connectTitle: 'Solana Wallet verbinden & Rolle wählen',
  },
  settings: {
    ...EN.settings,
    profileTitle: 'Profil & Rolle (Lokal)',
    displayName: 'Anzeigename',
    region: 'Region',
    defaultRole: 'Standardrolle',
    themeLanguageTitle: 'Design & Sprache',
    language: 'Sprache',
    savePreferences: 'Einstellungen speichern',
  },
};

const PCM: Translations = {
  nav: {
    pages: 'PAGES',
    aiReferee: 'AI REFEREE',
    support: 'SUPPORT',
    dashboard: 'Dashboard',
    escrows: 'Escrow Contracts',
    createEscrow: 'Create Escrow',
    submitWork: 'Submit Work',
    walletPay: 'Wallet & Pay',
    refereeCenter: 'Referee Hub',
    persistence: 'Stay-Live Check',
    disputes: 'Disputes',
    auditLog: 'Audit Log',
    notifications: 'Alerts',
    settings: 'Settings',
    helpDocs: 'Help & Docs',
    homeTab: 'Home',
    submitTab: 'Submit',
    walletTab: 'Wallet',
    client: 'Client',
    freelancer: 'Freelancer',
    failClosedGuard: 'Fail-Closed Guard',
    guardDesc: '5-layer guard dey keep 100% of SOL safe.',
    viewPublicOverview: 'Check public overview →',
  },
  topbar: {
    searchPlaceholder: 'Find anything...',
    connectWallet: 'Connect Wallet',
    connecting: 'Dey connect...',
    apiOnline: 'API Dey Online',
    apiOffline: 'API Don Off',
    checkingApi: 'Dey check API',
    mockMode: 'Demo Mode',
    liveAlerts: 'Sharp Referee Alerts',
    markAllRead: 'Mark all read',
    viewAllAlerts: 'See all alerts →',
    noAlerts: 'No alert yet.',
  },
  landing: {
    ...EN.landing,
    whyGhostProof: 'Why GhostProof',
    howItWorks: 'How E Dey Work',
    spokenVerdicts: 'Voice Verdict',
    liveApp: 'Open App',
    signIn: 'Enter',
    openApp: 'Open App',
    heroTitleBefore: 'Verified work. Money locked. ',
    heroTitleHighlight: 'Talked verdict.',
    heroTitleAfter: ' No ghosting.',
    heroSubtitle:
      'GhostProof dey lock freelance money for Solana Devnet, check live work with 5-layer AI referee wey no fit fall for trick, talk verdict aloud via ElevenLabs, and release remaining 50% only after persistence check pass.',
    chooseRoleCta: 'Pick Role & Try App',
    twoStepAtomic: 'Two-Step Sure Release',
    splitHeadline: '50% Once Verify · 50% When E Stay',
    problemsTitle: 'Built to Stop Freelance Ghosting & AI Wayo',
    workflowTitle: 'How GhostProof Dey Work in 4 Steps',
    voiceDemoTitle: 'Hear Every Referee Verdict Loud',
    borderlessTitle: 'Pay Any Freelancer Worldwide, Zero Border',
    createEscrowBtn: 'Create Solana Escrow',
  },
  pages: {
    ...EN.pages,
    dashboardTitle: 'Dashboard',
    dashboardSubtitle: 'Live Solana Devnet escrow overview, AI referee verdicts, and voice audits',
    newSolanaEscrow: 'New Solana Escrow',
    submitDeliverable: 'Submit Work',
    lockedInEscrow: 'Locked for Escrow',
    totalBounties: 'All Bounties',
    releasedPayouts: 'Money Released',
    blockedPending: 'Blocked / Dey Wait',
    recentActivity: 'Recent Escrow Work & Payouts',
    escrowsTitle: 'Solana Escrows',
    createEscrowTitle: 'Create Solana Escrow',
    submitTitle: 'Submit & Verify Work',
    refereeTitle: 'Referee & Verification Center',
    persistenceTitle: 'Persistence Monitor',
    walletTitle: 'Solana Devnet Wallet & Payouts',
    disputesTitle: 'Disputes, Appeals & Security Blocks',
    auditTitle: 'Audit Log',
    notificationsTitle: 'Alerts',
    settingsTitle: 'Profile & Settings',
    supportTitle: 'Help & Docs',
    connectTitle: 'Connect Solana Wallet & Pick Role',
    backToHome: '← Go back home',
  },
  settings: {
    ...EN.settings,
    profileTitle: 'Profile & Role (Browser Local)',
    savePreferences: 'Save Settings',
  },
};

const YO: Translations = {
  nav: {
    pages: 'ÀWỌN OJÚ-EWÉ',
    aiReferee: 'ADÁJỌ́ AI',
    support: 'ÌRÀNLỌ́WỌ́',
    dashboard: 'Pátákó Àkójọ',
    escrows: 'Àwọn Escrow',
    createEscrow: 'Ṣẹ̀dá Escrow',
    submitWork: 'Fi Iṣẹ́ Ránṣẹ́',
    walletPay: 'Àpò Owó & Ìsanwó',
    refereeCenter: 'Ibùdó Adájọ́',
    persistence: 'Ìdúróṣinṣin',
    disputes: 'Àwọn Àríyànjiyàn',
    auditLog: 'Àkọsílẹ̀ Àyẹ̀wò',
    notifications: 'Àwọn Ìfitọ́nilétí',
    settings: 'Ètò',
    helpDocs: 'Ìrànlọ́wọ́ & Ìwé',
    homeTab: 'Ilé',
    submitTab: 'Firánṣẹ́',
    walletTab: 'Àpò Owó',
    client: 'Oníbàárà',
    freelancer: 'Oníṣẹ́ Ọ̀fẹ́',
    failClosedGuard: 'Ààbò Fail-Closed',
    guardDesc: 'Ààbò ìpele 5 máa ń dáàbò bo SOL rẹ 100%.',
    viewPublicOverview: 'Wo àkójọpọ̀ gbangba →',
  },
  topbar: {
    ...EN.topbar,
    searchPlaceholder: 'Wá ohunkóhun...',
    connectWallet: 'So Àpò Owó Pọ̀',
    connecting: 'Ń sopọ̀...',
    apiOnline: 'API Wà Lórí Ayélujára',
    apiOffline: 'API Ti Kúrò',
    checkingApi: 'Ń ṣàyẹ̀wò API',
    mockMode: 'Ìpo Àfihàn',
    liveAlerts: 'Àwọn Ìfitọ́nilétí Adájọ́',
    markAllRead: 'Ṣe àmì pé a ti kà á',
    viewAllAlerts: 'Wo gbogbo ìfitọ́nilétí →',
    noAlerts: 'Kò sí ìfitọ́nilétí síbẹ̀.',
  },
  landing: {
    ...EN.landing,
    whyGhostProof: 'Kí ló dé GhostProof',
    howItWorks: 'Bí Ó Ṣe Ń Ṣiṣẹ́',
    spokenVerdicts: 'Ìdájọ́ Ohùn',
    liveApp: 'Ohun Èlò',
    signIn: 'Wọlé',
    openApp: 'Ṣí Ohun Èlò',
    heroTitleBefore: 'Iṣẹ́ tí a fìdí múlẹ̀. Owó tí a tì pa. ',
    heroTitleHighlight: 'Ìdájọ́ lórí ohùn.',
    heroTitleAfter: ' Kò sí àdánù.',
    heroSubtitle:
      'GhostProof máa ń tì owó iṣẹ́ mọ́ Solana Devnet, ṣàyẹ̀wò iṣẹ́ lórí ìkànnì pẹ̀lú adájọ́ AI ìpele 5, sọ ìdájọ́ sókè pẹ̀lú ElevenLabs, ó sì máa ń tú 50% ìkẹyìn sílẹ̀ kìkì nígbà tí ojú-òpó bá dúró.',
    chooseRoleCta: 'Yan Ipa & Gbìyànjú Rẹ̀',
    twoStepAtomic: 'Ìsanwó Ìpele Méjì',
    splitHeadline: '50% Ní Ìyẹ̀wò · 50% Ní Ìdúróṣinṣin',
    createEscrowBtn: 'Ṣẹ̀dá Solana Escrow',
  },
  pages: {
    ...EN.pages,
    dashboardTitle: 'Pátákó Àkójọ',
    dashboardSubtitle: 'Àkójọpọ̀ escrow Solana Devnet, ìdájọ́ adájọ́ AI, àti àyẹ̀wò ohùn',
    newSolanaEscrow: 'Escrow Tuntun',
    submitDeliverable: 'Fi Iṣẹ́ Ránṣẹ́',
    lockedInEscrow: 'Tí A Tì Mọ́ Escrow',
    totalBounties: 'Àpapọ̀ Iṣẹ́',
    releasedPayouts: 'Owó Tí A Ti San',
    blockedPending: 'Tí A Dádúró',
    recentActivity: 'Ìṣẹ̀lẹ̀ Escrow & Ìsanwó Lọ́wọ́lọ́wọ́',
    escrowsTitle: 'Àwọn Solana Escrow',
    createEscrowTitle: 'Ṣẹ̀dá Solana Escrow',
    submitTitle: 'Fi Iṣẹ́ Ránṣẹ́ & Ṣàyẹ̀wò',
    refereeTitle: 'Ibùdó Adájọ́ & Ìfìdí múlẹ̀',
    persistenceTitle: 'Olùṣọ́ Ìdúróṣinṣin',
    walletTitle: 'Àpò Owó & Ìsanwó Solana Devnet',
    disputesTitle: 'Àríyànjiyàn & Ààbò',
    auditTitle: 'Àkọsílẹ̀ Àyẹ̀wò',
    notificationsTitle: 'Àwọn Ìfitọ́nilétí',
    settingsTitle: 'Ìròyìn & Ètò',
    supportTitle: 'Ìrànlọ́wọ́ & Àwọn Ìwé',
    connectTitle: 'So Àpò Owó Solana Pọ̀ & Yan Ipa',
    backToHome: '← Padà sí ilé',
  },
  settings: {
    ...EN.settings,
    profileTitle: 'Ìròyìn & Ipa (Nínú Ẹ̀rọ)',
    displayName: 'Orúkọ Ìfihàn',
    email: 'Ímeèlì',
    region: 'Agbègbè',
    defaultRole: 'Ipa Àkọ́kọ́',
    themeLanguageTitle: 'Àwọ̀ & Èdè',
    language: 'Èdè',
    savePreferences: 'Fi Àwọn Ètò Pamọ́',
  },
};

const HA: Translations = {
  nav: {
    pages: 'SHAFUKA',
    aiReferee: 'ALKALIN AI',
    support: 'TAIMAKO',
    dashboard: 'Allon Aiki',
    escrows: 'Asusun Escrow',
    createEscrow: 'Ƙirƙiri Escrow',
    submitWork: 'Aika Aiki',
    walletPay: 'Walat da Biya',
    refereeCenter: 'Cibiyar Alkali',
    persistence: 'Dorewa',
    disputes: 'Ƙorafe-ƙorafe',
    auditLog: 'Rajistar Bincike',
    notifications: 'Sanarwa',
    settings: 'Saituna',
    helpDocs: 'Taimako da Bayanai',
    homeTab: 'Gida',
    submitTab: 'Aika',
    walletTab: 'Walat',
    client: 'Abokin Ciniki',
    freelancer: 'Ma’aikaci',
    failClosedGuard: 'Kariyar Fail-Closed',
    guardDesc: 'Kariya mai matakai 5 tana tsare SOL 100%.',
    viewPublicOverview: 'Duba shafin jama’a →',
  },
  topbar: {
    ...EN.topbar,
    searchPlaceholder: 'Bincika komai...',
    connectWallet: 'Haɗa Walat',
    connecting: 'Ana haɗawa...',
    apiOnline: 'API Yana Aiki',
    apiOffline: 'API Baya Aiki',
    checkingApi: 'Ana duba API',
    mockMode: 'Yanayin Gwaji',
    liveAlerts: 'Sanarwar Alkali',
    markAllRead: 'Alama an karanta duka',
    viewAllAlerts: 'Duba dukkan sanarwa →',
    noAlerts: 'Babu sanarwa tukuna.',
  },
  landing: {
    ...EN.landing,
    whyGhostProof: 'Dalilin GhostProof',
    howItWorks: 'Yadda Yake Aiki',
    spokenVerdicts: 'Hukuncin Murya',
    liveApp: 'Shiga App',
    signIn: 'Shiga',
    openApp: 'Buɗe App',
    heroTitleBefore: 'Aiki tabbatacce. Kuɗi a kulle. ',
    heroTitleHighlight: 'Hukuncin murya.',
    heroTitleAfter: ' Babu guduwa.',
    heroSubtitle:
      'GhostProof yana rufe kuɗin aiki akan Solana Devnet, yana tantance aiki da alkalin AI mai matakai 5, yana karanta hukunci da murya ta ElevenLabs, sannan yana sakin kashi 50% na ƙarshe idan aikin ya tabbata yana nan.',
    chooseRoleCta: 'Zaɓi Matsayi ka Gwada',
    twoStepAtomic: 'Saki Mataki Biyu',
    splitHeadline: '50% Bayan Tabbatarwa · 50% Bayan Dorewa',
    createEscrowBtn: 'Ƙirƙiri Solana Escrow',
  },
  pages: {
    ...EN.pages,
    dashboardTitle: 'Allon Aiki',
    dashboardSubtitle: 'Bayanin asusun Solana Devnet, hukuncin alkalin AI, da binciken murya',
    newSolanaEscrow: 'Sabon Escrow',
    submitDeliverable: 'Aika Aiki',
    lockedInEscrow: 'An Kulle a Escrow',
    totalBounties: 'Jimillar Ayyuka',
    releasedPayouts: 'Kuɗin da aka Biya',
    blockedPending: 'An Dakatar / Ana Jira',
    recentActivity: 'Ayyukan Escrow da Biyan Kuɗi na Kwanan Nan',
    escrowsTitle: 'Asusun Solana Escrow',
    createEscrowTitle: 'Ƙirƙiri Solana Escrow',
    submitTitle: 'Aika & Tabbatar da Aiki',
    refereeTitle: 'Cibiyar Alkali da Tabbatarwa',
    persistenceTitle: 'Mai Kula da Dorewa',
    walletTitle: 'Walat da Biyan Kuɗi na Solana Devnet',
    disputesTitle: 'Ƙorafe-ƙorafe da Kariyar Tsaro',
    auditTitle: 'Rajistar Bincike',
    notificationsTitle: 'Sanarwa',
    settingsTitle: 'Bayanan Mutum da Saituna',
    supportTitle: 'Taimako da Bayanai',
    connectTitle: 'Haɗa Walat na Solana & Zaɓi Matsayi',
    backToHome: '← Koma gida',
  },
  settings: {
    ...EN.settings,
    profileTitle: 'Bayanai da Matsayi (Na Na’ura)',
    displayName: 'Sunan Nuni',
    email: 'Imel',
    region: 'Yanki',
    defaultRole: 'Matsayin Farko',
    themeLanguageTitle: 'Siffa da Harshe',
    language: 'Harshe',
    savePreferences: 'Ajiye Saituna',
  },
};

const IG: Translations = {
  nav: {
    pages: 'PEEJI',
    aiReferee: 'ONYE IKPE AI',
    support: 'NKWADO',
    dashboard: 'Bọọdụ Ọrụ',
    escrows: 'Nchekwa Escrow',
    createEscrow: 'Mepụta Escrow',
    submitWork: 'Ziga Ọrụ',
    walletPay: 'Akpa Ego & Ụgwọ',
    refereeCenter: 'Ebe Ikpe AI',
    persistence: 'Nkwụsi Ike',
    disputes: 'Esemokwu',
    auditLog: 'Ndekọ Nyocha',
    notifications: 'Ọkwa',
    settings: 'Ntọala',
    helpDocs: 'Enyemaka & Akwụkwọ',
    homeTab: 'Ụlọ',
    submitTab: 'Ziga',
    walletTab: 'Akpa Ego',
    client: 'Onye Ahịa',
    freelancer: 'Onye Ọrụ',
    failClosedGuard: 'Nchedo Fail-Closed',
    guardDesc: 'Nchedo ụzọ 5 na-echebe 100% SOL.',
    viewPublicOverview: 'Lee nchịkọta ọha →',
  },
  topbar: {
    ...EN.topbar,
    searchPlaceholder: 'Chọọ ihe ọ bụla...',
    connectWallet: 'Jikọọ Akpa Ego',
    connecting: 'Na-ejikọ...',
    apiOnline: 'API Dị N’ịntanetị',
    apiOffline: 'API Anọghị',
    checkingApi: 'Na-enyocha API',
    mockMode: 'Ọnọdụ Ngosi',
    liveAlerts: 'Ọkwa Onye Ikpe AI',
    markAllRead: 'Kaa na agụọla',
    viewAllAlerts: 'Lee ọkwa niile →',
    noAlerts: 'Enweghị ọkwa ugbu a.',
  },
  landing: {
    ...EN.landing,
    whyGhostProof: 'Gịnị mere GhostProof',
    howItWorks: 'Otú O Si Arụ Ọrụ',
    spokenVerdicts: 'Ikpe Olu',
    liveApp: 'Ngwa',
    signIn: 'Banye',
    openApp: 'Mepee Ngwa',
    heroTitleBefore: 'Ọrụ ekwenyere. Ego akpọchiri. ',
    heroTitleHighlight: 'Ikpe olu ekwuru.',
    heroTitleAfter: ' Enweghị mgbanahụ.',
    heroSubtitle:
      'GhostProof na-akpọchi ego ọrụ na Solana Devnet, na-enyocha ọrụ dị ndụ na onye ikpe AI nwere nchedo 5, na-agụ ikpe n’olu site na ElevenLabs, ma na-ahapụ 50% ikpeazụ naanị mgbe ọrụ nọgidere.',
    chooseRoleCta: 'Họrọ Ọrụ & Nwaa Ya',
    twoStepAtomic: 'Ntọhapụ Nzọụkwụ Abụọ',
    splitHeadline: '50% Mgbe Ekwenyere · 50% Mgbe O Kwụsiri',
    createEscrowBtn: 'Mepụta Solana Escrow',
  },
  pages: {
    ...EN.pages,
    dashboardTitle: 'Bọọdụ Ọrụ',
    dashboardSubtitle: 'Nchịkọta escrow Solana Devnet, ikpe AI, na nyocha olu',
    newSolanaEscrow: 'Escrow Ọhụrụ',
    submitDeliverable: 'Ziga Ọrụ',
    lockedInEscrow: 'Akpọchiri na Escrow',
    totalBounties: 'Ọrụ Niile',
    releasedPayouts: 'Ego Akwụrụla',
    blockedPending: 'Akụrụla / Na-eche',
    recentActivity: 'Ọrụ Escrow & Ịkwụ Ụgwọ Nso A',
    escrowsTitle: 'Solana Escrows',
    createEscrowTitle: 'Mepụta Solana Escrow',
    submitTitle: 'Ziga & Nyochaa Ọrụ',
    refereeTitle: 'Ebe Ikpe & Nkwenye AI',
    persistenceTitle: 'Nlekọta Nkwụsi Ike',
    walletTitle: 'Akpa Ego & Ịkwụ Ụgwọ Solana Devnet',
    disputesTitle: 'Esemokwu & Nchedo',
    auditTitle: 'Ndekọ Nyocha',
    notificationsTitle: 'Ọkwa',
    settingsTitle: 'Profaịlụ & Ntọala',
    supportTitle: 'Enyemaka & Akwụkwọ',
    connectTitle: 'Jikọọ Akpa Ego Solana & Họrọ Ọrụ',
    backToHome: '← Laghachi n’ụlọ',
  },
  settings: {
    ...EN.settings,
    profileTitle: 'Profaịlụ & Ọrụ (Na Nchọgharị)',
    displayName: 'Aha Ngosi',
    email: 'Imel',
    region: 'Mpaghara',
    defaultRole: 'Ọrụ Mbụ',
    themeLanguageTitle: 'Ụdị & Asụsụ',
    language: 'Asụsụ',
    savePreferences: 'Chekwaa Ntọala',
  },
};

const TW: Translations = {
  nav: {
    pages: 'NKRATAFA',
    aiReferee: 'AI ƆTEMMUAFO',
    support: 'MMOA',
    dashboard: 'Adwumayɛbea',
    escrows: 'Escrow Sikakorabea',
    createEscrow: 'Bɔ Escrow',
    submitWork: 'Fa Adwuma Kɔ',
    walletPay: 'Sika Kotoku & Akatua',
    refereeCenter: 'Ɔtemmuafo Bea',
    persistence: 'Tena Hɔ Daa',
    disputes: 'Nsɛmnsɛm',
    auditLog: 'Nhwehwɛmu Kyerɛwtohɔ',
    notifications: 'Amanneɛbɔ',
    settings: 'Nhyehyɛe',
    helpDocs: 'Mmoa & Nhoma',
    homeTab: 'Fie',
    submitTab: 'Fa Kɔ',
    walletTab: 'Kotoku',
    client: 'Adwumawura',
    freelancer: 'Adwumayɛni',
    failClosedGuard: 'Fail-Closed Bammɔ',
    guardDesc: 'Bammɔ afã 5 bɔ SOL ho ban 100%.',
    viewPublicOverview: 'Hwɛ amansan nsɛm →',
  },
  topbar: {
    ...EN.topbar,
    searchPlaceholder: 'Hwehwɛ biribiara...',
    connectWallet: 'Fa Wallet Ka Ho',
    connecting: 'Ɛreka ho...',
    apiOnline: 'API Wɔ Hɔ',
    apiOffline: 'API Adum',
    checkingApi: 'Ɛrehwehwɛ API',
    mockMode: 'Nkyerɛkyerɛmu',
    liveAlerts: 'Ɔtemmuafo Amanneɛbɔ',
    markAllRead: 'Hyɛ sɛ wɔakenkan nyinaa',
    viewAllAlerts: 'Hwɛ amanneɛbɔ nyinaa →',
    noAlerts: 'Amanneɛbɔ biara nni hɔ.',
  },
  landing: {
    ...EN.landing,
    whyGhostProof: 'Adɛn GhostProof',
    howItWorks: 'Sɛnea Ɛyɛ Adwuma',
    spokenVerdicts: 'Nne Atemmu',
    liveApp: 'App',
    signIn: 'Kɔ Mu',
    openApp: 'Bue App',
    heroTitleBefore: 'Adwuma a wɔasɔ ahwɛ. Sika a wɔatɔ mu. ',
    heroTitleHighlight: 'Nne atemmu.',
    heroTitleAfter: ' Nnaadaa nni hɔ.',
    heroSubtitle:
      'GhostProof to adwuma sika mu wɔ Solana Devnet so, de AI ɔtemmuafo a ɔwɔ bammɔ afã 5 hwehwɛ adwuma no mu, ka atemmu no wɔ ElevenLabs nne mu, na egyaa 50% a ɛka no bere a adwuma no da so wɔ hɔ.',
    chooseRoleCta: 'Yi Wo Dwuma & Sɔ Hwɛ',
    twoStepAtomic: 'Akatua Anammɔn Abien',
    splitHeadline: '50% Bere a Wɔagye Atom · 50% Bere a Ɛtena Hɔ',
    createEscrowBtn: 'Bɔ Solana Escrow',
  },
  pages: {
    ...EN.pages,
    dashboardTitle: 'Adwumayɛbea',
    dashboardSubtitle: 'Solana Devnet escrow nsɛm, AI ɔtemmuafo atemmu, ne nne nhwehwɛmu',
    newSolanaEscrow: 'Escrow Foforo',
    submitDeliverable: 'Fa Adwuma Kɔ',
    lockedInEscrow: 'Sika a Wɔatɔ Mu',
    totalBounties: 'Adwuma Nyinaa',
    releasedPayouts: 'Akatua a Wɔagyaa',
    blockedPending: 'Wɔasiw / Ɛretwɛn',
    recentActivity: 'Escrow Adwuma & Akatua a Ɛrekɔ So',
    escrowsTitle: 'Solana Escrow Sikakorabea',
    createEscrowTitle: 'Bɔ Solana Escrow',
    submitTitle: 'Fa Adwuma Kɔ & Sɔ Hwɛ',
    refereeTitle: 'Ɔtemmuafo & Nhwehwɛmu Bea',
    persistenceTitle: 'Tena-Hɔ-Daa Hwɛso',
    walletTitle: 'Solana Devnet Sika Kotoku & Akatua',
    disputesTitle: 'Nsɛmnsɛm & Bammɔ',
    auditTitle: 'Nhwehwɛmu Kyerɛwtohɔ',
    notificationsTitle: 'Amanneɛbɔ',
    settingsTitle: 'Wo Ho Nsɛm & Nhyehyɛe',
    supportTitle: 'Mmoa & Nhoma',
    connectTitle: 'Fa Solana Wallet Ka Ho & Yi Dwuma',
    backToHome: '← San kɔ fie',
  },
  settings: {
    ...EN.settings,
    profileTitle: 'Wo Ho Nsɛm & Dwuma (Wɔ Browser Mu)',
    displayName: 'Din',
    email: 'Imel',
    region: 'Beae',
    defaultRole: 'Dwuma Titiriw',
    themeLanguageTitle: 'Ahosuo & Kasa',
    language: 'Kasa',
    savePreferences: 'Sie Nhyehyɛe',
  },
};

export const TRANSLATIONS: Record<SupportedLanguage, Translations> = {
  en: EN,
  am: AM,
  pcm: PCM,
  yo: YO,
  ha: HA,
  ig: IG,
  tw: TW,
  es: ES,
  fr: FR,
  de: DE,
};

export function getTranslations(lang: SupportedLanguage): Translations {
  return TRANSLATIONS[lang] || EN;
}
