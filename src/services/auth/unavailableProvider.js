import { unavailableError } from './errors.js';

// Used when no account service is configured. It never invents a user or a session:
// reading the session says "nobody is signed in", every write fails with an honest error.
export const unavailableProvider = {
  available: false,
  getSession: async () => null,
  login: async () => { throw unavailableError(); },
  register: async () => { throw unavailableError(); },
  logout: async () => { throw unavailableError(); },
  requestPasswordReset: async () => { throw unavailableError(); },
};
