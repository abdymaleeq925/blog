const PRODUCTION_API_URL = 'https://blog-backend-m5ss.onrender.com';

const isLocalhost = typeof window !== 'undefined' && window.location.hostname === 'localhost';

const rawApiUrl = isLocalhost
  ? 'http://localhost:4444'
  : import.meta.env.VITE_BLOG_API_URL || PRODUCTION_API_URL;

// Ensure no trailing slash
export const API_URL = rawApiUrl.replace(/\/+$/, '');

export const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://blog-4wsh.onrender.com').replace(/\/+$/, '');

export const SITE_NAME = 'FutureTech Blog';

export const CONTACT_EMAIL = 'abdymalikbatyrkulov@gmail.com';

export const OFFICE_ADDRESS = 'Büyükdere Caddesi, Levent, Beşiktaş/İstanbul, Türkiye';

export const POST_CATEGORIES = [
  { value: 'Quantum', label: 'Quantum Computing' },
  { value: 'Environment', label: 'Environment' },
  { value: 'Healthcare', label: 'Healthcare' },
  { value: 'Biotechnology', label: 'Biotechnology' },
  { value: 'Other', label: 'Other' },
];
