import { createHmac } from 'node:crypto';

import { describe, expect, it } from 'vitest';

import { createRazorpayClient, isValidWebhookSignature } from '@/features/payments/razorpay';

function fakeFetch(...bodies: unknown[]) {
  const calls: { method?: string; url: string; auth: string | null; body: unknown }[] = [];
  const fetchImpl: typeof fetch = async (input, init) => {
    calls.push({
      method: init?.method,
      url: String(input),
      auth: new Headers(init?.headers).get('authorization'),
      body: init?.body ? JSON.parse(String(init.body)) : undefined,
    });
    const body = bodies[calls.length - 1];
    return new Response(JSON.stringify(body ?? {}), { status: body ? 200 : 400 });
  };
  return { client: createRazorpayClient({ keyId: 'rzp_test_a', keySecret: 'shh' }, fetchImpl), calls };
}

describe('createRazorpayClient', () => {
  it('creates an order in minor units', async () => {
    const { client, calls } = fakeFetch({ id: 'order_1' });
    expect(await client.createOrder({ amountMinor: 44_000, currency: 'INR', receipt: 'BK123456' })).toEqual({
      id: 'order_1',
    });
    expect(calls[0]).toEqual({
      method: 'POST',
      url: 'https://api.razorpay.com/v1/orders',
      auth: `Basic ${Buffer.from('rzp_test_a:shh').toString('base64')}`,
      body: { amount: 44_000, currency: 'INR', receipt: 'BK123456' },
    });
  });

  it('does not refund twice', async () => {
    const { client, calls } = fakeFetch({ items: [{ id: 'rfnd_1', status: 'processed' }] });
    expect(await client.refund('pay_1')).toEqual({ id: 'rfnd_1', status: 'processed' });
    expect(calls).toHaveLength(1);
  });

  it('refunds when there is no refund yet', async () => {
    const { client, calls } = fakeFetch({ items: [] }, { id: 'rfnd_2', status: 'pending' });
    expect((await client.refund('pay_1')).id).toBe('rfnd_2');
    expect(calls[1]?.url).toBe('https://api.razorpay.com/v1/payments/pay_1/refund');
  });

  it('hides the provider answer when a call fails', async () => {
    const { client } = fakeFetch();
    await expect(client.orderPayments('order_1')).rejects.toMatchObject({ status: 502, code: 'payment_provider_failed' });
  });
});

describe('isValidWebhookSignature', () => {
  const body = Buffer.from('{"event":"payment.captured"}');
  const signature = createHmac('sha256', 'secret').update(body).digest('hex');

  it('accepts only the exact body signed with our secret', () => {
    expect(isValidWebhookSignature(body, signature, 'secret')).toBe(true);
    expect(isValidWebhookSignature(Buffer.from('{"event":"order.paid"}'), signature, 'secret')).toBe(false);
    expect(isValidWebhookSignature(body, signature, 'other')).toBe(false);
    expect(isValidWebhookSignature(body, '', 'secret')).toBe(false);
  });
});
