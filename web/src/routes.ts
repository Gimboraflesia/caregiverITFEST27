import type { TextKey } from './i18n/index.tsx';
import type { Role } from './lib/types.ts';

/** roles: kosong = semua akun yang sudah masuk; 'public' = tanpa akun. Jalurnya sama dengan versi lama. */
export interface AppRoute { path: string; title: TextKey; roles?: Role[] | 'public' }

export const ROUTES: AppRoute[] = [
  { path: '/', title: 'nav.home', roles: 'public' },
  { path: '/auth', title: 'nav.account', roles: 'public' },
  { path: '/caregiver-review', title: 'nav.application', roles: ['caregiver'] },
  { path: '/dashboard', title: 'nav.dashboard' },
  { path: '/explore', title: 'nav.explore' },
  { path: '/caregiver/:id', title: 'nav.passport' },
  { path: '/assessment', title: 'nav.assessment', roles: ['seeker'] },
  { path: '/matches', title: 'nav.matches', roles: ['seeker'] },
  { path: '/compare', title: 'nav.compare', roles: ['seeker'] },
  { path: '/book/:id', title: 'nav.book', roles: ['seeker'] },
  { path: '/bookings', title: 'nav.bookings' },
  { path: '/bookings/:id', title: 'nav.booking' },
  { path: '/chat', title: 'nav.chat', roles: ['seeker', 'caregiver'] },
  { path: '/care', title: 'nav.care', roles: ['seeker', 'caregiver'] },
  { path: '/circle', title: 'nav.contacts', roles: ['seeker'] },
  { path: '/feedback', title: 'nav.feedback', roles: ['seeker'] },
  { path: '/safety', title: 'nav.safety' },
  { path: '/schedule', title: 'nav.schedule', roles: ['caregiver'] },
  { path: '/profile', title: 'nav.profile', roles: ['caregiver'] },
  { path: '/admin/users', title: 'nav.users', roles: ['admin'] },
  { path: '/admin/caregivers', title: 'nav.caregivers', roles: ['admin'] },
  { path: '/admin/moderation', title: 'nav.moderation', roles: ['admin'] },
  { path: '/admin/categories', title: 'nav.categories', roles: ['admin'] },
];
