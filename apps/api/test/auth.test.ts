import { test } from "node:test";
import assert from "node:assert/strict";
import { hashPassword, verifyPassword } from "../src/auth/password";
import { RefreshStore } from "../src/auth/refreshStore";

test("passwords use unique salts and verify safely", async () => {
  const a = await hashPassword("password123");
  const b = await hashPassword("password123");
  assert.notEqual(a, b);
  assert.equal(await verifyPassword("password123", a), true);
  assert.equal(await verifyPassword("wrong", a), false);
  assert.equal(await verifyPassword("password123", "broken"), false);
});

test("rotation rejects reuse and revokes the family", async () => {
  process.env.JWT_SECRET = "test-secret-at-least-32-characters-long";
  const rows: any[] = [];
  const tokens = {
    create: async ({ data }: any) => { const row = { ...data, id: String(rows.length), revokedAt: null }; rows.push(row); return row; },
    findUnique: async ({ where }: any) => rows.find(row => row.tokenHash === where.tokenHash),
    update: async ({ where, data }: any) => Object.assign(rows.find(row => row.id === where.id), data),
    updateMany: async ({ where, data }: any) => rows.filter(row => row.familyId === where.familyId).forEach(row => Object.assign(row, data)),
  };
  const db: any = { refreshToken: tokens, $transaction: async (fn: any) => fn({ refreshToken: tokens, $executeRaw: async () => {} }) };
  const redis: any = { set: async () => "OK" };
  const store = new RefreshStore(db, redis);
  const first = await store.issue("user");
  const second = await store.rotate(first);
  assert.ok(second);
  assert.equal(await store.rotate(first), null);
  assert.equal(await store.rotate(second), null);
});
