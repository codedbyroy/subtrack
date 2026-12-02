import { test } from "node:test";
import assert from "node:assert/strict";
import { handleBillingEvent } from "../src/routes/billing";

const event = { id: "evt_1", type: "checkout.session.completed", data: { object: { metadata: { userId: "user_1" } } } };
function database() {
  let status: string | undefined;
  let plan = "FREE";
  let fail = false;
  let updates = 0;
  const events = {
    findUnique: async () => status ? { status } : null,
    upsert: async ({ create }: any) => { status ??= create.status ?? "PENDING"; },
    updateMany: async ({ where, data }: any) => { if (status === where.status.not) return { count: 0 }; status = data.status; return { count: 1 }; },
    update: async ({ data }: any) => { status = data.status; },
  };
  const db = {
    webhookEvent: events,
    $transaction: async (fn: any) => {
      const before = { status, plan };
      try { return await fn({ webhookEvent: events, user: { update: async ({ data }: any) => { if (fail) throw new Error("crash"); plan = data.plan; updates++; } } }); }
      catch (error) { status = before.status; plan = before.plan; throw error; }
    },
  };
  return { db: db as never, state: () => ({ status, plan, updates }), setFail: (value: boolean) => { fail = value; } };
}

test("checkout upgrades the user and ignores duplicate events", async () => {
  const mock = database();
  assert.deepEqual(await handleBillingEvent(mock.db, event), { received: true });
  assert.deepEqual(await handleBillingEvent(mock.db, event), { received: true, duplicate: true });
  assert.deepEqual(mock.state(), { status: "PROCESSED", plan: "PRO", updates: 1 });
});

test("failed event can be retried after a crash", async () => {
  const mock = database();
  mock.setFail(true);
  await assert.rejects(handleBillingEvent(mock.db, event), /crash/);
  assert.equal(mock.state().status, "FAILED");
  mock.setFail(false);
  await handleBillingEvent(mock.db, event);
  assert.deepEqual(mock.state(), { status: "PROCESSED", plan: "PRO", updates: 1 });
});
