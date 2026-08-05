export const AUTH_COOKIE_NAME = "hireflow_admin_session";

const encoder = new TextEncoder();

type SessionPayload = {
  email: string;
  exp: number;
};

function toBase64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function fromBase64Url(value: string) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function sign(value: string, secret: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    {name: "HMAC", hash: "SHA-256"},
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
  return toBase64Url(new Uint8Array(signature));
}

function constantTimeEqual(left: string, right: string) {
  if (left.length !== right.length) return false;
  let mismatch = 0;
  for (let index = 0; index < left.length; index += 1) {
    mismatch |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return mismatch === 0;
}

function getAuthSecret() {
  return process.env.HIREFLOW_AUTH_SECRET?.trim() ?? "";
}

export function isAuthConfigured() {
  return Boolean(
    process.env.HIREFLOW_ADMIN_EMAIL?.trim() &&
      process.env.HIREFLOW_ADMIN_PASSWORD &&
      getAuthSecret(),
  );
}

export async function createAuthToken(email: string) {
  const secret = getAuthSecret();
  if (!secret) throw new Error("HireFlow admin authentication is not configured.");

  const payload: SessionPayload = {
    email: email.trim().toLowerCase(),
    exp: Date.now() + 8 * 60 * 60 * 1000,
  };
  const encodedPayload = toBase64Url(encoder.encode(JSON.stringify(payload)));
  const signature = await sign(encodedPayload, secret);
  return `${encodedPayload}.${signature}`;
}

export async function verifyAuthToken(token?: string | null) {
  const secret = getAuthSecret();
  if (!token || !secret) return null;

  const [encodedPayload, suppliedSignature] = token.split(".");
  if (!encodedPayload || !suppliedSignature) return null;

  const expectedSignature = await sign(encodedPayload, secret);
  if (!constantTimeEqual(suppliedSignature, expectedSignature)) return null;

  try {
    const payload = JSON.parse(
      new TextDecoder().decode(fromBase64Url(encodedPayload)),
    ) as SessionPayload;
    const adminEmail = process.env.HIREFLOW_ADMIN_EMAIL?.trim().toLowerCase();

    if (!payload.email || !payload.exp || payload.exp <= Date.now()) return null;
    if (!adminEmail || payload.email !== adminEmail) return null;

    return payload;
  } catch {
    return null;
  }
}
