import { createHmac } from 'node:crypto';

import request from 'supertest';
import { describe, expect, it } from 'vitest';

import { createApp } from '@/app';
import type { PaymentEvent } from '@/features/bookings/service';
import { fakeDependencies } from '@/test/dependencies';

const SECRET = 'webhook-secret-for-tests';

function send(event: object, { secret = SECRET, configured = SECRET as string | undefined } = {}) {
  const handled: PaymentEvent[] = [];
  const base = fakeDependencies();
  const app = createApp({
    ...base,
    paymentWebhookSecret: configured,
    bookings: { ...base.bookings, handleEvent: async (received) => void handled.push(received) },
  });
  const body = JSON.stringify(event);
  const response = request(app)
    .post('/webhooks/razorpay')
    .set('Content-Type', 'application/json')
    .set('X-Razorpay-Event-Id', 'evt_1')
    .set('X-Razorpay-Signature', createHmac('sha256', secret).update(body).digest('hex'))
    .send(body);
  return { response, handled };
}

const paid = { event: 'payment.captured', payload: { payment: { entity: { id: 'pay_1', order_id: 'order_1' } } } };

describe('POST /webhooks/razorpay', () => {
  it('passes on a signed payment', async () => {
    const { response, handled } = send(paid);
    expect((await response).status).toBe(204);
    expect(handled).toEqual([{ id: 'evt_1', type: 'payment.captured', orderId: 'order_1', payload: paid }]);
  });

  it('does not settle anything for a failed payment', async () => {
    const { response, handled } = send({ ...paid, event: 'payment.failed' });
    await response;
    expect(handled[0]?.orderId).toBeNull();
  });

  it('refuses a message signed by someone else, or when no secret is set', async () => {
    const forged = send(paid, { secret: 'guess' });
    expect((await forged.response).status).toBe(400);
    expect(forged.handled).toEqual([]);

    const unset = send(paid, { configured: '' });
    expect((await unset.response).status).toBe(400);
    expect(unset.handled).toEqual([]);
  });
});
