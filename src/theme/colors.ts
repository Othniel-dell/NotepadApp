export interface ThemeColors {
  background: string;
  surface: string;
  surfaceElevated: string;
  surfacePressed: string;
  selectedCard: string;
  border: string;
  borderSubtle: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  checklistText: string;
  accent: string;
  accentSoft: string;
  danger: string;
  dangerSoft: string;
  warning: string;
  checkboxBorder: string;
  fabBackground: string;
  fabBorder: string;
  modalBackdrop: string;
  switchTrackOff: string;
}

export const DarkColors: ThemeColors = {
  background: '#000000',
  surface: '#1C1C1E',
  surfaceElevated: '#262628',
  surfacePressed: '#2C2C2E',
  selectedCard: '#1E2433',
  border: '#2C2C2E',
  borderSubtle: '#1F1F22',
  textPrimary: '#F2F2F7',
  textSecondary: '#8E8E93',
  textMuted: '#6E6E73',
  checklistText: '#B5B5BA',
  accent: '#3B7BF6',
  accentSoft: 'rgba(59, 123, 246, 0.16)',
  danger: '#FF453A',
  dangerSoft: 'rgba(255, 69, 58, 0.15)',
  warning: '#FFD60A',
  checkboxBorder: '#8E8E93',
  fabBackground: '#262628',
  fabBorder: '#343438',
  modalBackdrop: 'rgba(0,0,0,0.68)',
  switchTrackOff: '#3A3A3C',
};

export const LightColors: ThemeColors = {
  background: '#FFFFFF',
  surface: '#F2F2F7',
  surfaceElevated: '#E5E5EA',
  surfacePressed: '#DCDCE2',
  selectedCard: '#E8F0FE',
  border: '#E5E5EA',
  borderSubtle: '#E5E5EA',
  textPrimary: '#1C1C1E',
  textSecondary: '#636366',
  textMuted: '#8E8E93',
  checklistText: '#3A3A3C',
  accent: '#2B6CEE',
  accentSoft: 'rgba(43, 108, 238, 0.12)',
  danger: '#FF3B30',
  dangerSoft: 'rgba(255, 59, 48, 0.12)',
  warning: '#FFCC00',
  checkboxBorder: '#8E8E93',
  fabBackground: '#FFFFFF',
  fabBorder: '#E5E5EA',
  modalBackdrop: 'rgba(0,0,0,0.4)',
  switchTrackOff: '#D1D1D6',
};

export const Colors = DarkColors;
