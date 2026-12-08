export const colors = {
  background: '#F4F5F7',
  surface: '#FFFFFF',
  surfaceMuted: '#F9FAFB',
  border: '#D1D5DB',
  divider: '#E5E7EB',

  textPrimary: '#111827',
  textSecondary: '#374151',
  textMuted: '#6B7280',
  textOnColor: '#FFFFFF',

  primary: '#111827',
  success: '#16A34A',
  danger: '#DC2626',

  successSoft: '#DCFCE7',
  successStrong: '#15803D',
  dangerSoft: '#FEE2E2',
  dangerStrong: '#B91C1C',
  warningSoft: '#FEF3C7',
  warningStrong: '#B45309',
  infoSoft: '#DBEAFE',
  infoStrong: '#1D4ED8',
  neutralSoft: '#F3F4F6',
  neutralStrong: '#374151',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  pill: 999,
} as const;

export const typography = {
  title: { fontSize: 22, fontWeight: '700' },
  heading: { fontSize: 18, fontWeight: '600' },
  body: { fontSize: 14, fontWeight: '400' },
  bodyStrong: { fontSize: 14, fontWeight: '600' },
  caption: { fontSize: 13, fontWeight: '400' },
  stat: { fontSize: 20, fontWeight: '700' },
} as const;

export const MIN_TOUCH_TARGET = 48;
