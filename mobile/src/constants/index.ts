export const API_BASE_URL = __DEV__
// ? 'http://192.168.100.38:5000'
  ? 'https://home-os-backend.vercel.app/'
  : 'https://api.homeos.app';

export const EXPENSE_CATEGORIES = [
  { name: 'Electricity', icon: '⚡' },
  { name: 'Gas', icon: '🔥' },
  { name: 'Internet', icon: '🌐' },
  { name: 'Water', icon: '💧' },
  { name: 'Groceries', icon: '🛒' },
  { name: 'Medical', icon: '🏥' },
  { name: 'Education', icon: '📚' },
  { name: 'Transport', icon: '🚗' },
  { name: 'Entertainment', icon: '🎬' },
  { name: 'Maintenance', icon: '🔧' },
] as const;

export const BILL_TYPES = [
  'Electricity',
  'Gas',
  'Water',
  'Internet',
  'Rent',
  'Insurance',
  'Other',
] as const;

export const DOCUMENT_CATEGORIES = [
  'Warranty',
  'Invoice',
  'Property',
  'Insurance',
  'Identity',
  'Other',
] as const;

export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  THEME: 'theme',
  BIOMETRIC_ENABLED: 'biometric_enabled',
  ONBOARDING_COMPLETED: 'onboarding_completed',
} as const;
