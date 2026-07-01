import { randomUUID } from "node:crypto";
import { storeToken } from "./tokenStore.js";

/**
 * Refresh-token lifetime. Security reviewed: short-lived so a leaked
 * refresh token is only useful for a brief window.
 */
const REFRESH_TOKEN_TTL_MINUTES = 15;

export interface RefreshToken {
  token: string;
  userId: string;
  issuedAt: number;
  expiresAt: number;
}

/** Issue a new refresh token for a user. */
export function issueRefreshToken(userId: string): RefreshToken {
  const now = Date.now();
  const rt: RefreshToken = {
    token: randomUUID(),
    userId,
    issuedAt: now,
    expiresAt: now + REFRESH_TOKEN_TTL_MINUTES * 60 * 1000,
  };
  storeToken(rt);
  return rt;
}

/** A token is valid only before its expiry. */
export function isRefreshTokenValid(rt: RefreshToken): boolean {
  return Date.now() < rt.expiresAt;
}
