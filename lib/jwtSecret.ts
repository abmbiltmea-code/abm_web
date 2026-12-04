// Admin session signing key. No fallback: without JWT_SECRET, sign-in is refused and
// every token is rejected (a default key would let anyone forge an admin session).
// Edge-safe (proxy) — uses only TextEncoder.
export function getJwtSecret(): Uint8Array | null {
  const secret = process.env.JWT_SECRET;
  return secret ? new TextEncoder().encode(secret) : null;
}
