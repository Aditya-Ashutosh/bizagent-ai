// Minimal HS256 JWT verifier using Web Crypto so it can run in the Edge
// middleware runtime (jsonwebtoken relies on Node's `crypto` module, which
// isn't available there). Token *creation* still happens in lib/auth.ts.

export const SESSION_COOKIE_NAME = "bizagent_session";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-in-production";

function base64UrlDecode(str: string) {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/");
  const pad = padded.length % 4 === 0 ? "" : "=".repeat(4 - (padded.length % 4));
  const decoded = atob(padded + pad);
  return decoded;
}

async function hmacSha256(key: string, data: string) {
  const enc = new TextEncoder();
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    enc.encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", cryptoKey, enc.encode(data));
  const bytes = new Uint8Array(sig);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function verifyTokenAsync(token: string): Promise<{ uid: string } | null> {
  try {
    const [headerB64, payloadB64, sigB64] = token.split(".");
    if (!headerB64 || !payloadB64 || !sigB64) return null;

    const expectedSig = await hmacSha256(JWT_SECRET, `${headerB64}.${payloadB64}`);
    if (expectedSig !== sigB64) return null;

    const payload = JSON.parse(base64UrlDecode(payloadB64));
    if (payload.exp && Date.now() / 1000 > payload.exp) return null;

    return { uid: payload.uid };
  } catch {
    return null;
  }
}

// Sync wrapper isn't possible for Web Crypto, so middleware awaits this directly.
export function verifyToken(token: string) {
  return verifyTokenAsync(token);
}
