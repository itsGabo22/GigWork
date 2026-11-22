/**
 * STATIC MOCK DATA — Phase 0 only. REMOVE in Phase 1 (replaced by Supabase queries).
 * User-facing labels are i18n keys; names and amounts are sample data.
 * Amounts are what a Client proposes — GigWork never sets prices (AGENTS.md rule 3).
 */
import type es from '@/i18n/locales/es';

export type TradeKey = keyof typeof es.trades;
export type ZoneKey = keyof typeof es.zones;
type JobKey = keyof typeof es.mocks.jobs;
type PayKey = 'payPerDay' | 'payPerJob' | 'payPerHour';

export type MockOpportunity = {
  id: string;
  titleKey: JobKey;
  trade: TradeKey;
  payKey: PayKey;
  amountCOP: number;
  hoursAgo: number;
  zone: ZoneKey;
};

export type MockProfessional = {
  id: string;
  name: string;
  trade: TradeKey;
  rating: number;
  zone: ZoneKey;
  rateCOP: number;
  payKey: PayKey;
};

export const popularTrades: TradeKey[] = [
  'electrician',
  'plumber',
  'cleaning',
  'webDeveloper',
  'photographer',
  'painter',
  'tutor',
  'constructionHelper',
];

export const opportunities: MockOpportunity[] = [
  {
    id: 'op-1',
    titleKey: 'constructionHelper',
    trade: 'constructionHelper',
    payKey: 'payPerDay',
    amountCOP: 80000,
    hoursAgo: 2,
    zone: 'sur',
  },
  {
    id: 'op-2',
    titleKey: 'houseCleaning',
    trade: 'cleaning',
    payKey: 'payPerJob',
    amountCOP: 70000,
    hoursAgo: 5,
    zone: 'norte',
  },
  {
    id: 'op-3',
    titleKey: 'landingPage',
    trade: 'webDeveloper',
    payKey: 'payPerJob',
    amountCOP: 450000,
    hoursAgo: 9,
    zone: 'centro',
  },
];

export const professionals: MockProfessional[] = [
  {
    id: 'pr-1',
    name: 'Laura Gómez',
    trade: 'electrician',
    rating: 4.8,
    zone: 'centro',
    rateCOP: 35000,
    payKey: 'payPerHour',
  },
  {
    id: 'pr-2',
    name: 'Andrés Rosero',
    trade: 'plumber',
    rating: 4.5,
    zone: 'norte',
    rateCOP: 30000,
    payKey: 'payPerHour',
  },
  {
    id: 'pr-3',
    name: 'Camila Burbano',
    trade: 'webDeveloper',
    rating: 4.9,
    zone: 'oriente',
    rateCOP: 400000,
    payKey: 'payPerJob',
  },
  {
    id: 'pr-4',
    name: 'Jhon Erazo',
    trade: 'painter',
    rating: 4.2,
    zone: 'sur',
    rateCOP: 90000,
    payKey: 'payPerDay',
  },
  {
    id: 'pr-5',
    name: 'Diana Paz',
    trade: 'photographer',
    rating: 4.7,
    zone: 'centro',
    rateCOP: 250000,
    payKey: 'payPerJob',
  },
];
