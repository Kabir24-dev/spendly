// A JWT is three parts joined by dots: header.payload.signature
// The first two are only base64 text, so anyone can READ them. They are not secret.

export type JwtPayload = {
  id?: number;
  iat?: number; // issued at, in seconds
  exp?: number; // expires at, in seconds
};

function decodePart(part: string): Record<string, unknown> {
  // base64url -> normal base64, then add the missing "=" padding
  const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
  return JSON.parse(atob(padded));
}

export function decodeJwt(token: string): { header: Record<string, unknown>; payload: JwtPayload } | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    return { header: decodePart(parts[0]), payload: decodePart(parts[1]) as JwtPayload };
  } catch {
    return null;
  }
}

// True only when we can read an expiry date and it has passed
export function isExpired(token: string): boolean {
  const exp = decodeJwt(token)?.payload.exp;
  return typeof exp === 'number' && exp * 1000 <= Date.now();
}