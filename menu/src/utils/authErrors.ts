const KNOWN = new Map<string, string>([
  ['Invalid login credentials', 'Email or password is incorrect.'],
  ['User already registered', 'An account with this email already exists.'],
  ['Email not confirmed', 'Please confirm your email before signing in.'],
  ['Signup requires a valid password', 'Password must meet the minimum requirements.'],
  ['For security purposes, you can only request this once every 60 seconds', 'Please wait a minute before trying again.'],
]);

export const toAuthErrorMessage = (err: unknown): string => {
  if (err instanceof Error) {
    const mapped = KNOWN.get(err.message);
    if (mapped) return mapped;
    return err.message;
  }
  if (typeof err === 'string') return err;
  return 'Something went wrong. Please try again.';
};
