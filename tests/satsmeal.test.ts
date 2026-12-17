import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Server } from 'node:http';
import { createApp } from '../server.ts';
import { SatsMealStore } from '../src/server/store.ts';

let server: Server;
let baseUrl: string;
let store: SatsMealStore;

beforeAll(async () => {
  store = new SatsMealStore();
  const app = createApp(store);
  await new Promise<void>((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      if (addr && typeof addr === 'object') {
        baseUrl = `http://127.0.0.1:${addr.port}`;
      }
      resolve();
    });
  });
});

afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

describe('SatsMeal API v1 core contracts', () => {
  it('enforces server pricing, idempotency, and settles exactly once', async () => {
    store.resetDemo();
    const key = 'test-idem-key-1';

    const r1 = await fetch(`${baseUrl}/api/v1/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },
      body: JSON.stringify({ mealId: 'jollof-rice', qty: 2, totalSats: 1 }),
    });
    expect(r1.status).toBe(201);
    const d1 = (await r1.json()) as { order: { id: string; totalSats: number; qty: number } };
    expect(d1.order.totalSats).toBe(5000);

    // Same idempotency key returns identical order without double reserving
    const r2 = await fetch(`${baseUrl}/api/v1/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },
      body: JSON.stringify({ mealId: 'jollof-rice', qty: 2 }),
    });
    const d2 = (await r2.json()) as { order: { id: string } };
    expect(d2.order.id).toBe(d1.order.id);

    // Settle twice -> credits funded pool only once (+2 on top of initial 2 = 4)
    await fetch(`${baseUrl}/api/v1/orders/${d1.order.id}/settlement`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'simulate_paid' }),
    });
    await fetch(`${baseUrl}/api/v1/orders/${d1.order.id}/settlement`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'simulate_paid' }),
    });

    const snap = await (await fetch(`${baseUrl}/api/v1/state`)).json();
    const jollof = snap.meals.find((m: { id: string }) => m.id === 'jollof-rice');
    expect(jollof.fundedAvailable).toBe(4);
  });

  it('prevents concurrent over-claiming and rejects voucher replay', async () => {
    store.resetDemo();
    // tuwo-miyan starts with exactly 1 funded meal
    const [c1, c2] = await Promise.all([
      fetch(`${baseUrl}/api/v1/vouchers/claim`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mealId: 'tuwo-miyan', studentAlias: 'Student A' }),
      }),
      fetch(`${baseUrl}/api/v1/vouchers/claim`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mealId: 'tuwo-miyan', studentAlias: 'Student B' }),
      }),
    ]);

    const statuses = [c1.status, c2.status].sort();
    expect(statuses).toEqual([201, 409]);

    const winnerRes = c1.status === 201 ? c1 : c2;
    const { voucher } = (await winnerRes.json()) as {
      voucher: { id: string; qrPayload: string; manualCode: string };
    };
    expect(voucher.qrPayload).toMatch(/^SATSM:/);

    // Rotate invalidates previous QR payload
    const rotRes = await fetch(`${baseUrl}/api/v1/vouchers/${voucher.id}/rotate`, { method: 'POST' });
    expect(rotRes.status).toBe(200);
    const { voucher: rotated } = (await rotRes.json()) as { voucher: { qrPayload: string } };
    expect(rotated.qrPayload).not.toBe(voucher.qrPayload);

    const oldQrCheck = await fetch(`${baseUrl}/api/v1/vouchers/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ vendorId: 'kitchen-b', code: voucher.qrPayload }),
    });
    expect(oldQrCheck.status).toBe(404);

    // Redeem with rotated QR succeeds
    const redeemRes = await fetch(`${baseUrl}/api/v1/vouchers/redeem`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ vendorId: 'kitchen-b', code: rotated.qrPayload }),
    });
    expect(redeemRes.status).toBe(200);

    // Replay attempt with manual code or QR is rejected with 409
    const replayRes = await fetch(`${baseUrl}/api/v1/vouchers/redeem`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ vendorId: 'kitchen-b', code: voucher.manualCode }),
    });
    expect(replayRes.status).toBe(409);
  });

  it('requires valid signed Bearer role for admin and vendor package mutations', async () => {
    store.resetDemo();
    const unauth = await fetch(`${baseUrl}/api/v1/admin/students/eligibility`, { method: 'POST' });
    expect(unauth.status).toBe(401);

    const studentSessionRes = await fetch(`${baseUrl}/api/v1/auth/session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'student' }),
    });
    const { session: studentSession } = (await studentSessionRes.json()) as { session: { token: string } };

    const forbidden = await fetch(`${baseUrl}/api/v1/admin/students/eligibility`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${studentSession.token}` },
    });
    expect(forbidden.status).toBe(403);

    const adminSessionRes = await fetch(`${baseUrl}/api/v1/auth/session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'admin' }),
    });
    const { session: adminSession } = (await adminSessionRes.json()) as { session: { token: string } };

    const allowed = await fetch(`${baseUrl}/api/v1/admin/students/eligibility`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${adminSession.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ eligible: false }),
    });
    expect(allowed.status).toBe(200);
  });
});
