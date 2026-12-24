import test from "node:test";
import assert from "node:assert/strict";

const API = "http://localhost:4000/api";
let token = "";

test("TC-12: Invalid password returns 401 and no token", async () => {
  const res = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "demo@multitalent.local",
      password: "WrongPassword!",
    }),
  });
  assert.equal(res.status, 401);
  const data = await res.json();
  assert.equal(data.token, undefined);
});

test("TC-14: Protected /posts endpoint rejects unauthenticated request", async () => {
  const res = await fetch(`${API}/posts`);
  assert.equal(res.status, 401);
});

test("TC-01: Valid demo credentials return JWT token", async () => {
  const res = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "demo@multitalent.local",
      password: "DemoPass123!",
    }),
  });
  assert.equal(res.status, 200);
  const data = await res.json();
  token = data.token || data.accessToken;
  assert.ok(token, "Expected JWT token to be returned");
});

test("TC-02: Authenticated user can fetch posts queue", async () => {
  if (!token) {
    const loginRes = await fetch(`${API}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "demo@multitalent.local",
        password: "DemoPass123!",
      }),
    });
    const loginData = await loginRes.json();
    token = loginData.token || loginData.accessToken;
  }

  const res = await fetch(`${API}/posts`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const text = await res.text();
  assert.equal(res.status, 200, `Expected 200, got ${res.status}: ${text}`);
  const json = JSON.parse(text);
  const list = Array.isArray(json)
    ? json
    : json.data || json.posts || json.items || [];
  assert.ok(Array.isArray(list), `Expected array of posts, got: ${text}`);
});

test("TC-03: Authenticated user can create a draft post using 'body' field", async () => {
  const res = await fetch(`${API}/posts`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      title: "Automated Integration Test Post",
      body: "Created via node:test automated test suite.",
      status: "DRAFT",
    }),
  });
  assert.ok(res.status === 200 || res.status === 201, `Unexpected status: ${res.status}`);
  const json = await res.json();
  const created = json.data || json;
  assert.equal(created.title, "Automated Integration Test Post");
  assert.equal(created.body, "Created via node:test automated test suite.");
});

test("TC-15: SQL injection payload in login email fails safely", async () => {
  const res = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "' OR '1'='1",
      password: "any",
    }),
  });
  assert.ok(
    res.status === 400 || res.status === 401,
    `Expected 400 or 401, got ${res.status}`
  );
});
