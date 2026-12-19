export class AuthError extends Error {
  constructor(code, message, { fieldErrors, status } = {}) {
    super(message);
    this.name = 'AuthError';
    this.code = code; // e.g. 'invalid_credentials', 'email_taken', 'network', 'unavailable'
    this.fieldErrors = fieldErrors || null; // { email: 'Already in use' }
    this.status = status || null;
  }
}

export const unavailableError = () =>
  new AuthError('unavailable', 'Accounts are not open yet. The account service has not been connected, so nothing was sent or saved.');
