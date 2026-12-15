import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { authenticate, checkPassword, createSession, loginConfigurationError, SESSION_COOKIE, SESSION_SECONDS } from "../src/auth.ts";
import { isTag, isAlias, randomTag } from "../src/tags.ts";

const env = (over: Record<string, string>) => ({ ENVIRONMENT: "production", ...over }) as never;
const PW = "correct horse battery staple";
const prod = env({ EDITOR_PASSWORD: PW });
const withCookie = (v: string) => new Request("https://notes.example/edit", { headers: { Cookie: `x=1; ${SESSION_COOKIE}=${v}` } });

test("production without a (long enough) password fails closed", async () => {
  for (const e of [env({ DEV_EDITOR_EMAIL: "editor@localhost" }), env({ EDITOR_PASSWORD: "short" })]) {
    const r = await authenticate(new Request("https://notes.example/edit"), e);
    assert.equal(!r.ok && r.status, 500);
    assert.equal(await checkPassword(e, "short"), false);
  }
});

test("dev bypass only on localhost", async () => {
  const dev = env({ ENVIRONMENT: "development", DEV_EDITOR_EMAIL: "editor@localhost" });
  const local = await authenticate(new Request("http://localhost:8787/edit"), dev);
  assert.equal(local.ok, true);
  const remote = await authenticate(new Request("https://notes.example/edit"), dev);
  assert.equal(remote.ok, false);
});

test("password check", async () => {
  assert.equal(await checkPassword(prod, PW), true);
  assert.equal(await checkPassword(prod, PW + " "), false);
  assert.equal(await checkPassword(prod, ""), false);
});

test("valid session is accepted; missing, forged, expired or old-password sessions are rejected", async () => {
  const now = Date.now();
  const good = await createSession(prod, now);
  assert.equal((await authenticate(withCookie(good), prod, now)).ok, true);

  const none = await authenticate(new Request("https://notes.example/edit"), prod, now);
  assert.equal(!none.ok && none.status, 401);

  const [exp, sig] = good.split(".");
  const tampered = `${Number(exp) + 999999}.${sig}`;
  assert.equal((await authenticate(withCookie(tampered), prod, now)).ok, false);
  assert.equal((await authenticate(withCookie("garbage"), prod, now)).ok, false);

  const later = now + (SESSION_SECONDS + 1) * 1000;
  assert.equal((await authenticate(withCookie(good), prod, later)).ok, false);

  const changed = env({ EDITOR_PASSWORD: PW + "!" });
  assert.equal((await authenticate(withCookie(good), changed, now)).ok, false);
});

test("legacy cookies remain byte-for-byte compatible and retain EDITOR_NAME", async () => {
  const now = 1_800_000_000_000;
  const expires = now / 1000 + SESSION_SECONDS;
  const signature = createHmac("sha256", PW).update(`grh-notes session v1|${expires}`).digest("base64url");
  const cookie = `${expires}.${signature}`;
  const legacy = env({ EDITOR_PASSWORD: PW, EDITOR_NAME: "alice" });
  assert.equal(await createSession(legacy, now), cookie);
  assert.deepEqual(await authenticate(withCookie(cookie), legacy, now), { ok: true, user: { email: "alice", role: "admin" } });
});

test("invalid individual editor configurations fail closed without quoting credentials", async () => {
  const bad = [
    ["", /invalid JSON/], ["{hidden-password", /invalid JSON/], ["{}", /nonempty object/],
    ["[]", /nonempty object/], ["null", /nonempty object/], ['"text"', /nonempty object/],
    [JSON.stringify({ alice: 123 }), /string passwords/], [JSON.stringify({ alice: "hidden-password" }), /string passwords/],
    ...["", " ", "a".repeat(41), "a\u0000", "a\uE000", "a\uD800"].map((name) =>
      [JSON.stringify({ [name]: PW }), /invalid nickname/] as const),
    ...["AI", "Admin", "EDITOR"].map((name) => [JSON.stringify({ [name]: PW }), /reserved nickname/] as const),
    [JSON.stringify({ " Alice ": PW, ALICE: PW + "!" }), /duplicate nicknames/],
    [JSON.stringify({ "é": PW, "e\u0301": PW + "!" }), /duplicate nicknames/],
    [`{"alice":"${PW}","\\u0061lice":"${PW}!"}`, /duplicate nicknames/],
    [JSON.stringify({ alice: PW, 小明: PW }), /duplicate passwords/],
  ] as const;
  for (const [EDITORS, reason] of bad) {
    const invalid = env({ EDITOR_PASSWORD: PW, EDITORS });
    const result = await authenticate(withCookie(await createSession(prod)), invalid);
    assert.equal(!result.ok && result.status, 500);
    const error = loginConfigurationError(invalid) ?? "";
    assert.match(error, reason);
    assert.doesNotMatch(error, /hidden-password|correct horse/);
    assert.equal(await checkPassword(invalid, PW, "alice"), false);
  }
});

test("individual sessions bind a normalized nickname to its own password and session name", async () => {
  const alice = "alice-password-123";
  const ming = "another-password-123";
  const editors = (accounts: Record<string, string>) => env({ EDITOR_PASSWORD: PW, EDITORS: JSON.stringify(accounts) });
  const team = editors({ " Àlice ": alice, 小明: ming });
  const now = Date.now();
  assert.equal(await checkPassword(team, alice, " A\u0300LICE "), true);
  assert.equal(await checkPassword(team, ming, " 小明 "), true);
  assert.equal(await checkPassword(team, PW, "Àlice"), false);
  assert.equal(await checkPassword(team, alice, "unknown"), false);
  const a = await createSession(team, now, "àlice");
  const b = await createSession(team, now, "小明");
  assert.deepEqual(await authenticate(withCookie(a), team, now), { ok: true, user: { email: "Àlice", role: "admin" } });
  assert.deepEqual(await authenticate(withCookie(b), team, now), { ok: true, user: { email: "小明", role: "admin" } });
  const [expires, , sig] = a.split(".");
  const swapped = `${expires}.${b.split(".")[1]}.${sig}`;
  const forged = `${expires}.${Buffer.from("àlice").toString("base64url")}.${sig}`;
  for (const cookie of [swapped, forged, await createSession(prod, now)]) {
    assert.equal((await authenticate(withCookie(cookie), team, now)).ok, false);
  }
  assert.equal((await authenticate(withCookie(a), prod, now)).ok, false);
  assert.equal((await authenticate(withCookie(a), team, now + SESSION_SECONDS * 1000)).ok, false);
  for (const updated of [editors({ "Àlice": alice + "!", 小明: ming }), editors({ 小明: ming })]) {
    assert.equal((await authenticate(withCookie(a), updated, now)).ok, false);
    assert.equal((await authenticate(withCookie(b), updated, now)).ok, true);
  }
});

test("tags avoid 0 O 1 I L; aliases never look like tags", () => {
  for (let i = 0; i < 2000; i++) {
    const t = randomTag();
    assert.ok(isTag(t), t);
    assert.ok(!/[01OIL]/.test(t), t);
  }
  assert.ok(!isTag("0ABC") && !isTag("1ABC") && !isTag("ABCI") && !isTag("ABCL") && !isTag("ABCO"));
  assert.ok(isAlias("grh") && !isAlias("ABCD") && !isAlias("4chk"));
});
