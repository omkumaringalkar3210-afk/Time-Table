export type ThemeMode = 'dark' | 'light';

export interface AppTheme {
  mode: ThemeMode;
  isDark: boolean;
  bgBase: string;
  bgWebGradient: string;
  bgCard: string;
  bgCardSolid: string;
  bgCardHover: string;
  bgGlass: string;
  bgGlassSubtle: string;
  bgInput: string;
  bgInputFocused: string;
  bgModalOverlay: string;
  bgModalCard: string;
  bgLiveCard: string;
  bgPill: string;
  bgPillSelected: string;
  bgPillAction: string;
  bgBottomBar: string;

  // Accents
  cyan: string;
  cyanBright: string;
  cyanDim: string;
  cyanGlow: string;
  cyanBorder: string;
  cyanBorderActive: string;
  liveAccent: string;
  liveBadgeBg: string;
  liveBadgeBorder: string;

  // Secondary Accents
  purple: string;
  purpleDim: string;
  emerald: string;
  emeraldDim: string;
  amber: string;
  amberDim: string;
  rose: string;
  roseDim: string;

  // Stat Tiles
  statTotalBg: string;
  statTotalBorder: string;
  statTotalText: string;
  statRemBg: string;
  statRemBorder: string;
  statRemText: string;
  statDoneBg: string;
  statDoneBorder: string;
  statDoneText: string;

  // Text
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textDim: string;
  textOnAccent: string;

  // Borders
  borderLight: string;
  borderMuted: string;
  borderAction: string;

  // Web Shadows
  shadowCard: string;
  shadowLiveCard: string;
  shadowPillSelected: string;
  shadowStatTotal: string;
  shadowStatRem: string;
  shadowStatDone: string;

  // Watermark
  watermarkBg: string;
  watermarkBorder: string;
  watermarkDot: string;
  watermarkLabel: string;
  watermarkAuthor: string;
}

export const DARK_THEME: AppTheme = {
  mode: 'dark',
  isDark: true,
  bgBase: '#000000',
  bgWebGradient:
    'radial-gradient(circle at 18% 12%, rgba(0, 210, 235, 0.08), transparent 34%), radial-gradient(circle at 82% 85%, rgba(14, 116, 144, 0.07), transparent 38%), linear-gradient(180deg, #000000 0%, #020408 55%, #000204 100%)',
  bgCard: 'rgba(10, 14, 22, 0.42)',
  bgCardSolid: '#05080F',
  bgCardHover: 'rgba(16, 22, 34, 0.62)',
  bgGlass: 'rgba(255, 255, 255, 0.045)',
  bgGlassSubtle: 'rgba(255, 255, 255, 0.025)',
  bgInput: 'rgba(255, 255, 255, 0.045)',
  bgInputFocused: 'rgba(0, 229, 255, 0.08)',
  bgModalOverlay: 'rgba(0, 2, 6, 0.88)',
  bgModalCard: 'rgba(6, 9, 16, 0.88)',
  bgLiveCard: 'rgba(4, 24, 34, 0.52)',
  bgPill: 'rgba(255, 255, 255, 0.045)',
  bgPillSelected: 'rgba(34, 211, 238, 0.14)',
  bgPillAction: 'rgba(0, 229, 255, 0.10)',
  bgBottomBar: 'rgba(0, 2, 6, 0.96)',

  cyan: '#2CE6FA',
  cyanBright: '#38BDF8',
  cyanDim: 'rgba(44, 230, 250, 0.12)',
  cyanGlow: 'rgba(44, 230, 250, 0.75)',
  cyanBorder: 'rgba(44, 230, 250, 0.42)',
  cyanBorderActive: '#3DF0FF',
  liveAccent: '#48EAFF',
  liveBadgeBg: 'rgba(44, 230, 250, 0.16)',
  liveBadgeBorder: 'rgba(72, 234, 255, 0.72)',

  purple: '#A855F7',
  purpleDim: 'rgba(168, 85, 247, 0.15)',
  emerald: '#4ADE80',
  emeraldDim: 'rgba(74, 222, 128, 0.13)',
  amber: '#FBBF24',
  amberDim: 'rgba(251, 191, 36, 0.13)',
  rose: '#FB7185',
  roseDim: 'rgba(251, 113, 133, 0.13)',

  statTotalBg: 'rgba(255, 255, 255, 0.035)',
  statTotalBorder: 'rgba(226, 232, 240, 0.34)',
  statTotalText: '#F8FAFC',
  statRemBg: 'rgba(56, 189, 248, 0.065)',
  statRemBorder: 'rgba(56, 189, 248, 0.56)',
  statRemText: '#38BDF8',
  statDoneBg: 'rgba(74, 222, 128, 0.065)',
  statDoneBorder: 'rgba(74, 222, 128, 0.56)',
  statDoneText: '#4ADE80',

  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  textDim: 'rgba(148, 163, 184, 0.52)',
  textOnAccent: '#030810',

  borderLight: 'rgba(255, 255, 255, 0.16)',
  borderMuted: 'rgba(255, 255, 255, 0.09)',
  borderAction: 'rgba(44, 230, 250, 0.45)',

  shadowCard:
    '0 18px 44px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255, 255, 255, 0.22), inset 0 -1px 0 rgba(255, 255, 255, 0.05)',
  shadowLiveCard:
    '0 0 34px rgba(44, 230, 250, 0.28), 0 18px 44px rgba(0, 0, 0, 0.86), inset 0 1px 0 rgba(165, 243, 252, 0.34)',
  shadowPillSelected:
    '0 0 18px rgba(44, 230, 250, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.25)',
  shadowStatTotal: '0 0 18px rgba(255, 255, 255, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
  shadowStatRem: '0 0 22px rgba(56, 189, 248, 0.16), inset 0 1px 0 rgba(125, 211, 252, 0.24)',
  shadowStatDone: '0 0 22px rgba(74, 222, 128, 0.16), inset 0 1px 0 rgba(134, 239, 172, 0.24)',

  watermarkBg: 'rgba(5, 8, 15, 0.78)',
  watermarkBorder: 'rgba(44, 230, 250, 0.42)',
  watermarkDot: '#2CE6FA',
  watermarkLabel: 'rgba(241, 245, 249, 0.85)',
  watermarkAuthor: '#2CE6FA',
};

export const LIGHT_THEME: AppTheme = {
  mode: 'light',
  isDark: false,
  bgBase: '#EFF5F7',
  bgWebGradient:
    'radial-gradient(circle at 12% 10%, rgba(253, 230, 206, 0.72), transparent 45%), radial-gradient(circle at 86% 86%, rgba(190, 238, 237, 0.72), transparent 48%), linear-gradient(160deg, #F6F4EF 0%, #EEF5F8 52%, #E6F3F5 100%)',
  bgCard: 'rgba(255, 255, 255, 0.80)',
  bgCardSolid: '#FFFFFF',
  bgCardHover: 'rgba(255, 255, 255, 0.94)',
  bgGlass: 'rgba(255, 255, 255, 0.62)',
  bgGlassSubtle: 'rgba(255, 255, 255, 0.46)',
  bgInput: 'rgba(255, 255, 255, 0.78)',
  bgInputFocused: 'rgba(255, 255, 255, 0.98)',
  bgModalOverlay: 'rgba(15, 23, 42, 0.42)',
  bgModalCard: '#F8FBFD',
  bgLiveCard: 'rgba(240, 253, 253, 0.92)',
  bgPill: 'rgba(255, 255, 255, 0.85)',
  bgPillSelected: '#DCF7F6',
  bgPillAction: '#E6F9F8',
  bgBottomBar: 'rgba(244, 249, 251, 0.94)',

  cyan: '#16A8B8',
  cyanBright: '#0891B2',
  cyanDim: 'rgba(22, 168, 184, 0.12)',
  cyanGlow: 'rgba(56, 198, 204, 0.45)',
  cyanBorder: 'rgba(56, 198, 204, 0.60)',
  cyanBorderActive: '#36C6CC',
  liveAccent: '#139EAC',
  liveBadgeBg: '#DAF6F4',
  liveBadgeBorder: 'rgba(54, 198, 204, 0.65)',

  purple: '#9333EA',
  purpleDim: 'rgba(147, 51, 234, 0.10)',
  emerald: '#22B86A',
  emeraldDim: 'rgba(34, 184, 106, 0.12)',
  amber: '#D97706',
  amberDim: 'rgba(217, 119, 6, 0.12)',
  rose: '#E11D48',
  roseDim: 'rgba(225, 29, 72, 0.10)',

  statTotalBg: 'rgba(235, 251, 250, 0.78)',
  statTotalBorder: '#6FDCD8',
  statTotalText: '#2ABBC0',
  statRemBg: 'rgba(238, 246, 255, 0.80)',
  statRemBorder: '#71B9FF',
  statRemText: '#2589F5',
  statDoneBg: 'rgba(236, 253, 245, 0.80)',
  statDoneBorder: '#6AE2A4',
  statDoneText: '#2AC173',

  textPrimary: '#1E293B',
  textSecondary: '#475569',
  textMuted: '#64748B',
  textDim: '#94A3B8',
  textOnAccent: '#FFFFFF',

  borderLight: 'rgba(255, 255, 255, 0.94)',
  borderMuted: 'rgba(148, 163, 184, 0.24)',
  borderAction: '#48CFD4',

  shadowCard:
    '0 12px 30px rgba(15, 23, 42, 0.06), 0 2px 6px rgba(15, 23, 42, 0.03), inset 0 1px 0 rgba(255, 255, 255, 0.96)',
  shadowLiveCard:
    '0 14px 34px rgba(20, 184, 166, 0.18), 0 0 22px rgba(69, 207, 212, 0.16), inset 0 1px 0 rgba(255, 255, 255, 0.98)',
  shadowPillSelected:
    '0 6px 16px rgba(22, 168, 184, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
  shadowStatTotal: '0 8px 20px rgba(45, 190, 194, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
  shadowStatRem: '0 8px 20px rgba(37, 137, 245, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.9)',
  shadowStatDone: '0 8px 20px rgba(42, 193, 115, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.9)',

  watermarkBg: 'rgba(255, 255, 255, 0.92)',
  watermarkBorder: 'rgba(203, 213, 225, 0.85)',
  watermarkDot: '#26C6BA',
  watermarkLabel: '#475569',
  watermarkAuthor: '#137D87',
};

// Backwards-compatible default exports for existing non-hook consumers
export const GlassColors = {
  bgDark: DARK_THEME.bgBase,
  bgCard: DARK_THEME.bgCard,
  bgCardHover: DARK_THEME.bgCardHover,
  bgGlass: DARK_THEME.bgGlass,
  bgGlassSubtle: DARK_THEME.bgGlassSubtle,

  cyan: '#00E5FF',
  cyanBright: '#38BDF8',
  cyanDim: 'rgba(0, 229, 255, 0.14)',
  cyanGlow: 'rgba(0, 229, 255, 0.85)',
  cyanBorder: 'rgba(0, 229, 255, 0.35)',
  cyanBorderActive: '#00E5FF',

  purple: '#A855F7',
  purpleDim: 'rgba(168, 85, 247, 0.15)',
  emerald: '#10B981',
  emeraldDim: 'rgba(16, 185, 129, 0.15)',
  amber: '#F59E0B',
  amberDim: 'rgba(245, 158, 11, 0.15)',
  rose: '#F43F5E',
  roseDim: 'rgba(244, 63, 94, 0.15)',

  textPrimary: '#FFFFFF',
  textSecondary: 'rgba(255, 255, 255, 0.75)',
  textMuted: 'rgba(255, 255, 255, 0.45)',
  textDim: 'rgba(255, 255, 255, 0.25)',

  borderLight: 'rgba(255, 255, 255, 0.12)',
  borderMuted: 'rgba(255, 255, 255, 0.06)',
};

export const GlassShadows = {
  cyanGlow: {
    shadowColor: '#00E5FF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.55,
    shadowRadius: 18,
    elevation: 10,
  },
  cardSoft: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 22,
    elevation: 6,
  },
  neonButton: {
    shadowColor: '#00E5FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.65,
    shadowRadius: 18,
    elevation: 10,
  },
};
