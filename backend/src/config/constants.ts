export const EXPENSE_CATEGORIES = [
  { name: 'Electricity', icon: '⚡', isDefault: true },
  { name: 'Gas', icon: '🔥', isDefault: true },
  { name: 'Internet', icon: '🌐', isDefault: true },
  { name: 'Water', icon: '💧', isDefault: true },
  { name: 'Groceries', icon: '🛒', isDefault: true },
  { name: 'Medical', icon: '🏥', isDefault: true },
  { name: 'Education', icon: '📚', isDefault: true },
  { name: 'Transport', icon: '🚗', isDefault: true },
  { name: 'Entertainment', icon: '🎬', isDefault: true },
  { name: 'Maintenance', icon: '🔧', isDefault: true },
];

export const DOCUMENT_CATEGORIES = [
  'Warranty',
  'Invoice',
  'Property',
  'Insurance',
  'Identity',
  'Other',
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

export const PAGINATION_DEFAULTS = {
  PAGE: 1,
  LIMIT: 20,
  MAX_LIMIT: 100,
};
