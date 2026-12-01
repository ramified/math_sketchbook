import { test } from "node:test";
import assert from "node:assert/strict";
import app from "../src/index.ts";
import { createSession, SESSION_COOKIE, sessionCookieHeader } from "../src/auth.ts";
import { RENDER_VERSION } from "../src/book.ts";
import type { Env } from "../src/types.ts";

const origin = "https://small-problems.example";
const password = "correct horse battery staple";
const macros = String.raw`\renewcommand{\le}{\leqslant}`;
const db = {
  prepare() {
    return { async all() {
      return { results: [
        { key: "macros", value: macros },
        { key: "render_version", value: RENDER_VERSION },
      ] };
    } };
  },
  async batch(statements: unknown[]) {
    return statements.map(() => ({ results: [] }));
  },
} as unknown as D1Database;

const publicEnv = { DB: db, ENVIRONMENT: "production", EDITOR_PASSWORD: password } as Env;
const privateEnv = { ...publicEnv, PRIVATE_READ: "true", SESSION_NAME: "small_problems" };

test("private reading redirects pages and returns JSON for unauthenticated API requests", async () => {
  const env = { ...privateEnv, DB: undefined };
  const home = await app.request(`${origin}/`, {}, env);
  assert.equal(home.status, 303);
  assert.equal(home.headers.get("Location"), "/login?next=%2F");
  assert.equal(home.headers.get("X-Robots-Tag"), "noindex");

  const tag = await app.request(`${origin}/tag/2AB2?view=full`, {}, env);
  assert.equal(tag.status, 303);
  assert.equal(tag.headers.get("Location"), "/login?next=%2Ftag%2F2AB2%3Fview%3Dfull");

  for (const path of ["/api/knowl/2AB2", "/api/macros"]) {
    const response = await app.request(origin + path, {}, env);
    assert.equal(response.status, 401);
    assert.deepEqual(await response.json(), { error: "Not logged in." });
    assert.equal(response.headers.get("X-Robots-Tag"), "noindex");
  }
});

test("private login and logout work without a session and include noindex", async () => {
  const page = await app.request(`${origin}/login`, {}, privateEnv);
  assert.equal(page.status, 200);
  assert.equal(page.headers.get("X-Robots-Tag"), "noindex");

  const unconfigured = await app.request(`${origin}/login`, {}, { ...privateEnv, EDITOR_PASSWORD: undefined });
  assert.equal(unconfigured.status, 500);
  assert.equal(unconfigured.headers.get("X-Robots-Tag"), "noindex");

  const login = await app.request(`${origin}/login`, {
    method: "POST",
    headers: { Origin: origin },
    body: new URLSearchParams({ password }),
  }, privateEnv);
  assert.equal(login.status, 303);
  assert.equal(login.headers.get("Location"), "/edit");
  assert.match(login.headers.get("Set-Cookie") ?? "", /^small_problems_session=/);
  assert.equal(login.headers.get("X-Robots-Tag"), "noindex");

  const logout = await app.request(`${origin}/logout`, { method: "POST", headers: { Origin: origin } }, privateEnv);
  assert.equal(logout.status, 303);
  assert.equal(logout.headers.get("Location"), "/");
  assert.match(logout.headers.get("Set-Cookie") ?? "", /^small_problems_session=; .*Max-Age=0$/);
  assert.equal(logout.headers.get("X-Robots-Tag"), "noindex");
});

test("private macros require a session signed for the configured cookie name", async () => {
  const session = await createSession(privateEnv);
  const [cookie] = sessionCookieHeader(privateEnv, session).split(";");
  assert.equal(cookie, `small_problems_session=${session}`);

  const getMacros = (Cookie: string) => app.request(`${origin}/api/macros`, { headers: { Cookie } }, privateEnv);
  const response = await getMacros(cookie);
  assert.equal(response.status, 200);
  assert.equal(await response.text(), macros);
  assert.equal(response.headers.get("X-Robots-Tag"), "noindex");
  assert.equal((await getMacros(`${SESSION_COOKIE}=${session}`)).status, 401);

  const grhSession = await createSession(publicEnv);
  assert.match(sessionCookieHeader(publicEnv, grhSession), /^grh_session=/);
  assert.equal((await getMacros(`small_problems_session=${grhSession}`)).status, 401);
});

test("macros stay public unless PRIVATE_READ is exactly true", async () => {
  for (const PRIVATE_READ of [undefined, "false", "TRUE"]) {
    const response = await app.request(`${origin}/api/macros`, {}, { ...publicEnv, PRIVATE_READ });
    assert.equal(response.status, 200);
    assert.equal(await response.text(), macros);
    assert.equal(response.headers.get("X-Robots-Tag"), null);
  }
});
