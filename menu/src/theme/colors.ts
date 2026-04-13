export const colors = {
  primary: '#E23744',
  primaryDark: '#B81E2A',
  primaryLight: '#FDE7E9',

  secondary: '#1F2937',
  secondaryLight: '#4B5563',

  background: '#FFFFFF',
  surface: '#F9FAFB',
  surfaceAlt: '#F3F4F6',

  text: '#111827',
  textSecondary: '#6B7280',
  textMuted: '#9CA3AF',
  textOnPrimary: '#FFFFFF',

  border: '#E5E7EB',
  borderStrong: '#D1D5DB',

  error: '#DC2626',
  errorLight: '#FEE2E2',
  success: '#16A34A',
  successLight: '#DCFCE7',
  warning: '#F59E0B',
  warningLight: '#FEF3C7',
  info: '#2563EB',

  statusPending: '#F59E0B',
  statusPreparing: '#2563EB',
  statusServed: '#16A34A',
  statusPaid: '#6B7280',
  statusCancelled: '#DC2626',

  overlay: 'rgba(17, 24, 39, 0.5)',
  transparent: 'transparent',
} as const;

export type ColorName = keyof typeof colors;
