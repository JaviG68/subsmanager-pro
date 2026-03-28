import { BILLING_CYCLES, CATEGORIES, createSubscription } from '../models/subscription';

const SERVICE_NAMES = {
  Entertainment: ['Netflix', 'Disney+', 'HBO Max', 'Amazon Prime Video', 'Apple TV+', 'Crunchyroll', 'Spotify', 'YouTube Premium'],
  Software: ['Adobe Creative Cloud', 'Microsoft 365', 'Notion', 'Figma', 'ChatGPT Plus', 'GitHub Pro', '1Password', 'Dropbox'],
  Music: ['Apple Music', 'Spotify Premium', 'Amazon Music Unlimited', 'Tidal', 'Deezer Premium'],
  Cloud: ['iCloud+', 'Google One', 'Dropbox Plus', 'OneDrive Premium', 'Backblaze'],
  News: ['El País Digital', 'The New York Times', 'The Guardian', 'Mediastorm', 'Bloomberg'],
  Fitness: ['Nike Training Club', 'Fitbit Premium', 'Peloton', 'Gympass', 'Fitocracy'],
  Others: ['Gmail Premium', 'LinkedIn Premium', 'Skillshare', 'MasterClass', 'Kindle Unlimited'],
};

export const generateDemoData = (count = 12) => {
  const subscriptions = [];
  const now = new Date();

  for (let i = 0; i < count; i++) {
    const category = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
    const names = SERVICE_NAMES[category.value] || SERVICE_NAMES.Others;
    const name = names[Math.floor(Math.random() * names.length)] + (Math.random() > 0.7 ? ` ${Math.floor(Math.random() * 3) + 1}` : '');
    
    const cycle = BILLING_CYCLES[Math.floor(Math.random() * BILLING_CYCLES.length)];
    const baseAmount = Math.floor(Math.random() * 100) + 5;
    const amount = cycle.value === 'yearly' ? baseAmount * 10 : 
                   cycle.value === 'biannual' ? baseAmount * 5 :
                   cycle.value === 'quarterly' ? baseAmount * 2.5 :
                   cycle.value === 'bimonthly' ? baseAmount * 1.8 : baseAmount;

    const daysUntil = Math.floor(Math.random() * 30) - 5;
    const nextDate = new Date(now);
    nextDate.setDate(nextDate.getDate() + daysUntil);

    subscriptions.push(createSubscription({
      name,
      amount: Math.round(amount * 100) / 100,
      cycle: cycle.value,
      nextDate: nextDate.toISOString().split('T')[0],
      category: category.value,
    }));
  }

  return subscriptions;
};

export const generateId = () => {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};
