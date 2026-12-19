// Build-time configuration. Set in a .env file (see .env.example); Vite inlines the value at build.
// Empty means "no account service connected", and the UI says so honestly.
export const AUTH_API_URL = (import.meta.env.VITE_AUTH_API_URL || '').trim().replace(/\/+$/, '');
