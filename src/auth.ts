// Editor authentication uses EDITOR_PASSWORD or the per-editor passwords in EDITORS.
//
// Logging in at /login with the right password sets a session cookie "<expiry>.<signature>", where the signature
// is an HMAC-SHA256 of the expiry keyed by the password. So nothing is stored on the server, and changing the
// password logs out every existing session. Anything unverifiable is rejected (fail closed).

import type { Env, User } from "./types.ts";

export const SESSION_COOKIE = "grh_session";
export const SESSION_SECONDS = 30 * 24 * 3600;
export const MIN_PASSWORD_LENGTH = 16;

const enc = new TextEncoder();

function isLocalhost(url: URL): boolean {
  return url.hostname === "localhost" || url.hostname === "127.0.0.1" || url.hostname === "[::1]";
}

/** The configured password, or null when it is missing or too short to be safe on the open internet. */
function configuredPassword(env: Env): string | null {
  const p = env.EDITOR_PASSWORD ?? "";
  return p.length >= MIN_PASSWORD_LENGTH ? p : null;
}

export const NOT_CONFIGURED =
  `Editor login is not configured. Set the EDITOR_PASSWORD secret (at least ${MIN_PASSWORD_LENGTH} characters): ` +
  "npx wrangler secret put EDITOR_PASSWORD";

type EditorAccount = { name: string; password: string };

function normalizedName(name: string): string {
  return name.normalize("NFC").trim();
}

function foldedName(name: string): string {
  // Fold each character independently, including expansions such as ß and the two forms of sigma.
  return [...normalizedName(name)].map((ch) => ch === "ı" ? ch : ch.toLowerCase().toUpperCase().toLowerCase()).join("").normalize("NFC");
}

function configuredEditors(raw: string): Map<string, EditorAccount> | string {
  const error = (reason: string) => `Editor login is not configured. EDITORS ${reason}.`;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return error("contains invalid JSON");
  }
  if (!value || typeof value !== "object" || Array.isArray(value) || !Object.keys(value).length) {
    return error("must be a nonempty object mapping nicknames to passwords");
  }
  const editors = new Map<string, EditorAccount>();
  const passwords = new Set<string>();
  for (const [nickname, password] of Object.entries(value)) {
    const name = normalizedName(nickname);
    const key = foldedName(name);
    if (!name || [...name].length > 40 || /[\p{Cc}\p{Cf}\p{Co}\p{Cs}]/u.test(nickname)) {
      return error("contains an invalid nickname");
    }
    if (["ai", "admin", "editor"].includes(key)) return error("contains a reserved nickname");
    if (editors.has(key)) return error("contains duplicate nicknames");
    if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
      return error(`requires string passwords of at least ${MIN_PASSWORD_LENGTH} characters`);
    }
    const keyBytes = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(enc.encode(password));
    if (passwords.has(keyBytes)) return error("contains duplicate passwords");
    passwords.add(keyBytes);
    editors.set(key, { name, password });
  }
  // For a flat object of strings, count key tokens to catch duplicate keys discarded by JSON.parse.
  const keys = [...raw.matchAll(/"(?:\\[\s\S]|[^"\\])*"(\s*:)?/g)].filter((match) => match[1]);
  return keys.length === editors.size ? editors : error("contains duplicate nicknames");
}

export function loginConfigurationError(env: Env): string | null {
  if (env.EDITORS === undefined) return configuredPassword(env) ? null : NOT_CONFIGURED;
  const editors = configuredEditors(env.EDITORS);
  return typeof editors === "string" ? editors : null;
}

export function loginConfigured(env: Env): boolean {
  return loginConfigurationError(env) === null;
}

function editorUser(env: Env): User {
  return { email: env.EDITOR_NAME || "admin", role: "admin" };
}

function sessionCookieName(env: Env): string {
  return env.SESSION_NAME === undefined ? SESSION_COOKIE : `${env.SESSION_NAME}_session`;
}

export type AuthResult = { ok: true; user: User } | { ok: false; status: 401 | 403 | 500; message: string };

export async function authenticate(req: Request, env: Env, now = Date.now()): Promise<AuthResult> {
  // Local development bypass: only when explicitly enabled by `npm run dev` AND the request is to localhost.
  if (env.ENVIRONMENT === "development" && env.DEV_EDITOR_EMAIL && isLocalhost(new URL(req.url))) {
    return { ok: true, user: { email: env.DEV_EDITOR_EMAIL, role: "admin" } };
  }
  if (env.EDITORS !== undefined) {
    const editors = configuredEditors(env.EDITORS);
    if (typeof editors === "string") return { ok: false, status: 500, message: editors };
    const cookie = readCookie(req, sessionCookieName(env));
    const account = cookie && await verifyEditorSession(env, editors, cookie, now);
    return account
      ? { ok: true, user: { email: account.name, role: "admin" } }
      : { ok: false, status: 401, message: "Not logged in." };
  }
  const password = configuredPassword(env);
  if (!password) return { ok: false, status: 500, message: NOT_CONFIGURED };
  const cookie = readCookie(req, sessionCookieName(env));
  if (!cookie || !(await verifySession(env, password, cookie, now))) return { ok: false, status: 401, message: "Not logged in." };
  return { ok: true, user: editorUser(env) };
}

/** Constant-time password check. Returns false when no password is configured. */
export async function checkPassword(env: Env, given: string, nickname = ""): Promise<boolean> {
  if (env.EDITORS !== undefined) {
    const editors = configuredEditors(env.EDITORS);
    if (typeof editors === "string") return false;
    const account = editors.get(foldedName(nickname));
    // Unknown names go through the same digest comparison.
    const equal = await passwordsEqual(account?.password ?? editors.values().next().value!.password, given);
    return Boolean(account) && equal;
  }
  const password = configuredPassword(env);
  return password !== null && await passwordsEqual(password, given);
}

async function passwordsEqual(password: string, given: string): Promise<boolean> {
  const [a, b] = await Promise.all([digest(password), digest(given)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

/** Value for a fresh session cookie. Call only after checkPassword succeeded. */
export async function createSession(env: Env, now = Date.now(), nickname = ""): Promise<string> {
  let password: string | null;
  let name: string | undefined;
  if (env.EDITORS === undefined) {
    password = configuredPassword(env);
  } else {
    const editors = configuredEditors(env.EDITORS);
    const account = typeof editors === "string" ? undefined : editors.get(foldedName(nickname));
    password = account?.password ?? null;
    name = account?.name;
  }
  if (!password) throw new Error("Editor login is not configured.");
  const expires = Math.floor(now / 1000) + SESSION_SECONDS;
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", await hmacKey(password), enc.encode(payload(env, expires, name))));
  return `${expires}.${name === undefined ? "" : base64url(enc.encode(name)) + "."}${base64url(sig)}`;
}

export function sessionCookieHeader(env: Env, value: string): string {
  return `${sessionCookieName(env)}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${SESSION_SECONDS}`;
}

export function clearSessionCookieHeader(env: Env): string {
  return `${sessionCookieName(env)}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`;
}

async function verifySession(env: Env, password: string, value: string, now: number): Promise<boolean> {
  const m = /^(\d{1,12})\.([A-Za-z0-9_-]{43})$/.exec(value);
  if (!m) return false;
  const expires = Number(m[1]);
  if (expires * 1000 <= now) return false;
  const sig = fromBase64url(m[2]);
  if (!sig) return false;
  return crypto.subtle.verify("HMAC", await hmacKey(password), sig, enc.encode(payload(env, expires)));
}

async function verifyEditorSession(env: Env, editors: Map<string, EditorAccount>, value: string, now: number): Promise<EditorAccount | null> {
  const m = /^(\d{1,12})\.([A-Za-z0-9_-]{1,214})\.([A-Za-z0-9_-]{43})$/.exec(value);
  if (!m || Number(m[1]) * 1000 <= now) return null;
  const bytes = fromBase64url(m[2]);
  const sig = fromBase64url(m[3]);
  if (!bytes || !sig || base64url(bytes) !== m[2]) return null;
  let name: string;
  try {
    name = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
  } catch {
    return null;
  }
  const account = editors.get(foldedName(name));
  if (!account || account.name !== name) return null;
  const valid = await crypto.subtle.verify("HMAC", await hmacKey(account.password), sig, enc.encode(payload(env, Number(m[1]), name)));
  return valid ? account : null;
}

function payload(env: Env, expires: number, name?: string): string {
  if (name !== undefined) return `${env.SESSION_NAME ?? "grh-notes"} session v2|${expires}|${name}`;
  return `${env.SESSION_NAME ?? "grh-notes"} session v1|${expires}`;
}

function hmacKey(password: string): Promise<CryptoKey> {
  return crypto.subtle.importKey("raw", enc.encode(password), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

async function digest(s: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(s)));
}

function base64url(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64url(s: string): Uint8Array | null {
  try {
    const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (s.length % 4)) % 4));
    return Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
  } catch {
    return null;
  }
}

export function canEdit(user: User): boolean {
  return user.role === "editor" || user.role === "admin";
}

function readCookie(req: Request, name: string): string | null {
  const header = req.headers.get("Cookie") ?? "";
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return v.join("=");
  }
  return null;
}
