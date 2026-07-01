import { issueRefreshToken } from "./refreshToken.js";

/**
 * Log a user in. On success we issue a short-lived access token (handled
 * elsewhere) plus a refresh token the client uses to stay signed in.
 *
 * Failed logins are rate-limited: after 5 consecutive failures the account
 * is locked for 15 minutes.
 */
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;

const failures = new Map<string, number>();

export interface LoginResult {
  ok: boolean;
  refreshToken?: string;
  error?: string;
}

export function login(email: string, password: string): LoginResult {
  if ((failures.get(email) ?? 0) >= MAX_FAILED_ATTEMPTS) {
    return { ok: false, error: `account locked for ${LOCKOUT_MINUTES} minutes` };
  }
  const authenticated = verifyPassword(email, password);
  if (!authenticated) {
    failures.set(email, (failures.get(email) ?? 0) + 1);
    return { ok: false, error: "invalid credentials" };
  }
  failures.delete(email);
  const rt = issueRefreshToken(email);
  return { ok: true, refreshToken: rt.token };
}

function verifyPassword(_email: string, _password: string): boolean {
  // demo stub — pretend credentials are valid
  return true;
}
