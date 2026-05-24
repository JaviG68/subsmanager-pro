export const BILLING_CYCLES = [
  { label: 'Mensual', value: 'monthly', months: 1 },
  { label: 'Bimestral', value: 'bimonthly', months: 2 },
  { label: 'Trimestral', value: 'quarterly', months: 3 },
  { label: 'Semestral', value: 'biannual', months: 6 },
  { label: 'Anual', value: 'yearly', months: 12 },
];

export const CATEGORIES = [
  { label: 'Entretenimiento', value: 'Entertainment', color: '#8b5cf6', icon: 'Play' },
  { label: 'Software', value: 'Software', color: '#0ea5e9', icon: 'Code' },
  { label: 'Música', value: 'Music', color: '#10b981', icon: 'Music' },
  { label: 'Cloud', value: 'Cloud', color: '#f59e0b', icon: 'Cloud' },
  { label: 'Noticias', value: 'News', color: '#ef4444', icon: 'Newspaper' },
  { label: 'Fitness', value: 'Fitness', color: '#ec4899', icon: 'Dumbbell' },
  { label: 'Hogar', value: 'Home', color: '#14b8a6', icon: 'Home' },
  { label: 'Telefonía e Internet', value: 'PhoneInternet', color: '#6366f1', icon: 'Smartphone' },
  { label: 'Educación', value: 'Education', color: '#f97316', icon: 'GraduationCap' },
  { label: 'Gaming', value: 'Gaming', color: '#22c55e', icon: 'Gamepad2' },
  { label: 'Otros', value: 'Others', color: '#6b7280', icon: 'MoreHorizontal' },
];

export const createSubscription = (data) => ({
  name: data.name || '',
  amount: parseFloat(data.amount) || 0,
  cycle: data.cycle || 'monthly',
  nextDate: data.nextDate || new Date().toISOString().split('T')[0],
  category: data.category || 'Others',
  createdAt: data.createdAt || new Date().toISOString(),
  notes: data.notes || '',
});

export const getMonthlyAmount = (subscription) => {
  const cycle = BILLING_CYCLES.find(c => c.value === subscription.cycle);
  return subscription.amount / (cycle?.months || 1);
};

export const isUpcoming = (subscription, days = 3) => {
  const today = new Date();
  const nextDate = new Date(subscription.nextDate);
  const limit = new Date();
  limit.setDate(today.getDate() + days);
  return nextDate >= today && nextDate <= limit;
};

export const getCategoryInfo = (categoryValue) => {
  return CATEGORIES.find(c => c.value === categoryValue) || CATEGORIES[CATEGORIES.length - 1];
};
