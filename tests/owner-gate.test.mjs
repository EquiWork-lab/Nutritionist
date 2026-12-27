/**
 * Bypass test for the owner gate. Builds and starts the real app against a fake
 * Supabase that logs every database request, so each case can assert that the
 * database was never touched, not only that the visitor was redirected.
 * No real Supabase project or key is involved. Overwrites .next.
 */
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import http from "node:http";
import net from "node:net";
import { after, before, beforeEach, describe, test } from "node:test";

const NEXT_BIN = "node_modules/next/dist/bin/next";
const OWNER_ID = "11111111-1111-4111-8111-111111111111";
const CLIENT_ID = "99999999-9999-4999-8999-999999999999";
const SECRET = "Secret Client Name";

const user = (id, email, extra = {}) => ({
  id,
  email,
  aud: "authenticated",
  role: "authenticated",
  email_confirmed_at: "2026-01-01T00:00:00Z",
  app_metadata: {},
  user_metadata: {},
  created_at: "2026-01-01T00:00:00Z",
  ...extra,
});

const USERS = {
  owner: user(OWNER_ID, "owner@example.com"),
  stranger: user("22222222-2222-4222-8222-222222222222", "stranger@example.com"),
  // Claims the owner's address, unconfirmed, with self-written metadata.
  spoofer: user("33333333-3333-4333-8333-333333333333", "backup@example.com", {
    email_confirmed_at: null,
    user_metadata: { email_verified: true, role: "owner" },
  }),
  backup: user("44444444-4444-4444-8444-444444444444", "backup@example.com"),
};

const b64 = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
const exp = Math.floor(Date.now() / 1000) + 3600;
const tokenFor = (name) =>
  `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: USERS[name].id, exp, name })}.c2ln`;

function cookieFor(name) {
  const session = {
    access_token: tokenFor(name),
    refresh_token: "refresh",
    token_type: "bearer",
    expires_in: 3600,
    expires_at: exp,
    user: USERS[name],
  };
  return `sb-127-auth-token=base64-${b64(session)}`;
}

let dbRequests = [];
const supabase = http.createServer((req, res) => {
  const send = (status, body, headers = {}) => {
    res.writeHead(status, { "content-type": "application/json", ...headers });
    res.end(JSON.stringify(body));
  };
  req.resume();
  if (req.url.startsWith("/auth/v1/user")) {
    const token = (req.headers.authorization ?? "").replace("Bearer ", "");
    const name = Object.keys(USERS).find((key) => tokenFor(key) === token);
    return name ? send(200, USERS[name]) : send(401, { msg: "invalid token" });
  }
  if (req.url.startsWith("/rest/v1/")) {
    dbRequests.push(`${req.method} ${req.url.split("?")[0]}`);
    if (req.method !== "GET") return send(200, []);
    const row = { id: CLIENT_ID, name: SECRET, email: "c@example.com", status: "active" };
    const isClients = req.url.startsWith("/rest/v1/clients");
    const single = (req.headers.accept ?? "").includes("vnd.pgrst.object");
    return send(200, isClients ? (single ? row : [row]) : [], { "content-range": "*/0" });
  }
  return send(404, {});
});

async function freePort() {
  const server = net.createServer().listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address();
  server.close();
  await once(server, "close");
  return port;
}

let env;
const apps = [];

async function startApp(overrides) {
  const port = await freePort();
  const child = spawn(process.execPath, [NEXT_BIN, "start", "-H", "127.0.0.1", "-p", String(port)], {
    env: { ...env, ...overrides },
    stdio: "ignore",
  });
  apps.push(child);
  const base = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 100; i++) {
    try {
      await fetch(`${base}/login`);
      return base;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
  throw new Error("app did not start");
}

const get = (base, path, name, headers = {}) =>
  fetch(base + path, {
    redirect: "manual",
    headers: { ...(name ? { cookie: cookieFor(name) } : {}), ...headers },
  });

async function assertBlocked(res) {
  const body = await res.text();
  assert.ok([303, 307].includes(res.status), `expected a redirect, got ${res.status}`);
  assert.equal(new URL(res.headers.get("location"), "http://x").pathname, "/login");
  assert.ok(!body.includes(SECRET), "client data leaked in the body");
  assert.deepEqual(dbRequests, [], "database was touched");
}

/** The hidden inputs React renders for the server-action form holding `field`. */
function actionInputs(html, field) {
  const form = html.match(/<form[\s\S]*?<\/form>/g).find((f) => f.includes(`name="${field}"`));
  const decode = (s) => s.replaceAll("&quot;", '"').replaceAll("&amp;", "&");
  return [...form.matchAll(/<input type="hidden"[^>]*>/g)].map(([tag]) => [
    decode(tag.match(/name="([^"]*)"/)[1]),
    decode(tag.match(/value="([^"]*)"/)?.[1] ?? ""),
  ]);
}

function submit(base, path, inputs, name) {
  const body = new FormData();
  for (const [key, value] of inputs) body.append(key, value);
  body.append("name", "Injected");
  body.append("status", "active");
  body.append("notes", "Injected");
  return fetch(base + path, {
    method: "POST",
    redirect: "manual",
    body,
    headers: { origin: base, ...(name ? { cookie: cookieFor(name) } : {}) },
  });
}

let app;
let closedApp;

before(async () => {
  supabase.listen(0, "127.0.0.1");
  await once(supabase, "listening");
  // Explicit values win over any .env.local, so a real project is never used.
  env = {
    ...process.env,
    NEXT_TELEMETRY_DISABLED: "1",
    NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${supabase.address().port}`,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "fake-anon-key",
    SUPABASE_SERVICE_ROLE_KEY: "fake-service-key",
    ADMIN_USER_IDS: ` ${OWNER_ID} ,`,
    ADMIN_EMAILS: "backup@example.com",
  };
  const build = spawnSync(process.execPath, [NEXT_BIN, "build"], { env, encoding: "utf8" });
  assert.equal(build.status, 0, build.stdout + build.stderr);
  [app, closedApp] = await Promise.all([
    startApp({}),
    startApp({ ADMIN_USER_IDS: "", ADMIN_EMAILS: "owner@example.com" }),
  ]);
});

after(() => {
  apps.forEach((child) => child.kill());
  supabase.close();
  supabase.closeAllConnections();
});

beforeEach(() => {
  dbRequests = [];
});

const PATHS = ["/dashboard", "/dashboard?status=active", `/dashboard/clients/${CLIENT_ID}`];

describe("blocked visitors", () => {
  for (const name of [undefined, "stranger", "spoofer"]) {
    for (const path of PATHS) {
      test(`${name ?? "anonymous"} cannot open ${path}`, async () => {
        await assertBlocked(await get(app, path, name));
      });
    }
    test(`${name ?? "anonymous"} gets no data from a client-side navigation request`, async () => {
      const res = await get(app, "/dashboard", name, { rsc: "1" });
      assert.ok(!(await res.text()).includes(SECRET));
      assert.deepEqual(dbRequests, []);
    });
  }

  test("proxy guards every dashboard path, even unknown ones and image-like ones", async () => {
    await assertBlocked(await get(app, "/dashboard/no-such-page"));
    await assertBlocked(await get(app, "/dashboard/no-such-page.png"));
  });

  test("a forged session cookie is rejected", async () => {
    const forged = cookieFor("owner").replace(/base64-.*/, `base64-${b64({
      access_token: `${b64({ alg: "none" })}.${b64({ sub: OWNER_ID, exp })}.x`,
      refresh_token: "x",
      token_type: "bearer",
      expires_in: 3600,
      expires_at: exp,
      user: USERS.owner,
    })}`);
    await assertBlocked(
      await fetch(`${app}/dashboard`, { redirect: "manual", headers: { cookie: forged } })
    );
  });

  test("empty ADMIN_USER_IDS closes the dashboard for everyone", async () => {
    for (const path of PATHS) await assertBlocked(await get(closedApp, path, "owner"));
  });

  test("public sign-up page is closed", async () => {
    await assertBlocked(await get(app, "/signup"));
  });
});

describe("owner", () => {
  test("sees the client list and a client card", async () => {
    for (const path of PATHS) {
      const res = await get(app, path, "owner");
      assert.equal(res.status, 200);
      assert.ok((await res.text()).includes(SECRET), `no client data on ${path}`);
    }
  });

  test("a confirmed fallback email is accepted", async () => {
    const res = await get(app, "/dashboard", "backup");
    assert.equal(res.status, 200);
  });
});

describe("server actions", () => {
  const cases = [
    { action: "addClient", path: "/dashboard", field: "plan", write: "POST /rest/v1/clients" },
    {
      action: "updateClient",
      path: `/dashboard/clients/${CLIENT_ID}`,
      field: "notes",
      write: "PATCH /rest/v1/clients",
    },
  ];
  for (const { action, path, field, write } of cases) {
    test(`${action}: only the owner can write`, async () => {
      const inputs = actionInputs(await (await get(app, path, "owner")).text(), field);
      assert.ok(inputs.length > 0, "action form not found");

      for (const name of [undefined, "stranger", "spoofer"]) {
        dbRequests = [];
        await assertBlocked(await submit(app, path, inputs, name));
      }
      // Control: the same request from the owner does reach the database.
      dbRequests = [];
      await submit(app, path, inputs, "owner");
      assert.ok(dbRequests.includes(write), `owner write missing: ${dbRequests}`);
    });
  }
});
