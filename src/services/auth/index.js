import { AUTH_API_URL } from '../../config/env.js';
import { createHttpProvider } from './httpProvider.js';
import { unavailableProvider } from './unavailableProvider.js';

// The rest of the app only ever talks to this object. To use a different backend (Firebase, Supabase,
// a custom API), write another provider with the same five methods and return it here.
export const authService = AUTH_API_URL ? createHttpProvider(AUTH_API_URL) : unavailableProvider;
export { AuthError } from './errors.js';
