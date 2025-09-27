const ONE_MINUTE = 1000 * 60;

export const VERIFICATION_CODE_TTL = ONE_MINUTE * 10; // 10 minutes
export const RESET_PASSWORD_CODE_TTL = ONE_MINUTE * 5; // 5 minutes

/**
 * Generates a cache key for email verification codes.
 * @param email - The user's email address.
 * @returns The cache key string.
 */
export function generateVerificationCacheKey(email: string): string {
  return `verification-code-${email}`;
}

/**
 * Generates a cache key for password reset codes.
 * @param email - The user's email address.
 * @returns The cache key string.
 */
export function generateResetPasswordCacheKey(email: string): string {
  return `reset-password-${email}`;
}

/**
 * Generates a cache key for email verification codes.
 * @param email - The user's email address.
 * @returns The cache key string.
 */
export function generateOTPCacheKey(email: string): string {
  return `otp-code-${email}`;
}
