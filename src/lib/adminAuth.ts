const ADMIN_PASSWORDS: Record<string, string[]> = {
  'admin@sssweets.com': ['adminpassword123', 'admin123'],
  'ameeth933@gmail.com': ['adminpassword123', 'admin123'],
  'arifff86@gmail.com': ['12345'],
};

/** Returns true if the given email belongs to an administrator account. */
export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return Object.prototype.hasOwnProperty.call(ADMIN_PASSWORDS, email.trim().toLowerCase());
}

/** Validates an email and password pair against configured administrator accounts. */
export function isValidAdminCredentials(email: string, password: string): boolean {
  const normalized = email.trim().toLowerCase();
  const allowedPasswords = ADMIN_PASSWORDS[normalized];
  if (!allowedPasswords) return false;
  return allowedPasswords.includes(password);
}
