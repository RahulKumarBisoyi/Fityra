/**
 * Fityra Authentication & Privacy Contracts (Milestone 1 Architecture)
 *
 * Core Privacy Rules:
 * 1. Every user must have an isolated account; records must not leak between users.
 * 2. Real authentication will be implemented in Milestone 2 with a Node.js/Express/MySQL backend.
 * 3. In Milestone 1, this contract defines the shape of user sessions and client-side token storage,
 *    strictly disclaiming that offline shell mode is not real server authentication.
 */

export const AUTH_STATUS = {
  UNAUTHENTICATED: 'unauthenticated',
  GUEST_PREVIEW: 'guest_preview',
  AUTHENTICATED: 'authenticated', // Reserved for Milestone 2 backend auth
};

export const DEFAULT_ANONYMOUS_PROFILE = {
  id: 'guest_user_local',
  displayName: 'Fitness Pioneer',
  email: 'local_guest@fityra.internal',
  isVerified: false,
  isGuestPreview: true,
  createdAt: new Date().toISOString(),
};

/**
 * Validates whether credentials meet minimum security standards prior to server transmission.
 */
export function validateClientCredentials(email, password) {
  const errors = [];
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!email || !emailRegex.test(email)) {
    errors.push('Please enter a valid email address.');
  }

  if (!password || password.length < 8) {
    errors.push('Password must be at least 8 characters long.');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}
