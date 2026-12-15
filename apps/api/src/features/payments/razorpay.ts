import { createHmac, timingSafeEqual } from 'node:crypto';

import { z } from 'zod';

import { AppError } from '@/lib/app-error';

const BASE_URL = 'https://api.razorpay.com/v1';

const orderSchema = z.object({ id: z.string() });

const paymentSchema = z.object({
  id: z.string(),
  status: z.enum(['created', 'authorized', 'captured', 'refunded', 'failed']),
  amount: z.number().int(),
  currency: z.string(),
});

const refundSchema = z.object({ id: z.string(), status: z.enum(['pending', 'processed', 'failed']) });

const listOf = <T extends z.ZodType>(item: T) => z.object({ items: z.array(item) });

export type ProviderPayment = z.infer<typeof paymentSchema>;
export type ProviderRefund = z.infer<typeof refundSchema>;

type NewOrder = { amountMinor: number; currency: string; receipt: string };

export type PaymentProvider = {
  keyId: string;
  createOrder: (order: NewOrder) => Promise<{ id: string }>;
  orderPayments: (orderId: string) => Promise<ProviderPayment[]>;
  capture: (payment: ProviderPayment) => Promise<void>;
  refund: (paymentId: string) => Promise<ProviderRefund>;
};

type Credentials = { keyId: string; keySecret: string };

export function createRazorpayClient(
  { keyId, keySecret }: Credentials,
  fetchImpl: typeof fetch = fetch,
): PaymentProvider {
  const authorization = `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`;

  async function call<T>(method: 'GET' | 'POST', path: string, schema: z.ZodType<T>, body?: object): Promise<T> {
    const response = await fetchImpl(`${BASE_URL}${path}`, {
      method,
      headers: { Authorization: authorization, 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) {
      throw new AppError(502, 'payment_provider_failed', `The payment service answered ${response.status}`);
    }
    return schema.parse(await response.json());
  }

  return {
    keyId,
    createOrder({ amountMinor, currency, receipt }) {
      return call('POST', '/orders', orderSchema, { amount: amountMinor, currency, receipt });
    },
    async orderPayments(orderId) {
      return (await call('GET', `/orders/${encodeURIComponent(orderId)}/payments`, listOf(paymentSchema))).items;
    },
    async capture({ id, amount, currency }) {
      await call('POST', `/payments/${encodeURIComponent(id)}/capture`, paymentSchema, { amount, currency });
    },
    async refund(paymentId) {
      const path = `/payments/${encodeURIComponent(paymentId)}`;
      const { items } = await call('GET', `${path}/refunds`, listOf(refundSchema));
      const existing = items.find((refund) => refund.status !== 'failed');
      return existing ?? call('POST', `${path}/refund`, refundSchema, {});
    },
  };
}

export function isValidWebhookSignature(rawBody: Buffer, signature: string, secret: string): boolean {
  const expected = createHmac('sha256', secret).update(rawBody).digest();
  const received = Buffer.from(signature, 'hex');
  return received.length === expected.length && timingSafeEqual(received, expected);
}
