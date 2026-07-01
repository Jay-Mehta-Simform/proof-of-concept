import type { RefreshToken } from "./refreshToken.js";

const tokens = new Map<string, RefreshToken>();

export function storeToken(rt: RefreshToken): void {
  tokens.set(rt.token, rt);
}

export function findToken(token: string): RefreshToken | undefined {
  return tokens.get(token);
}

export function revokeToken(token: string): void {
  tokens.delete(token);
}
