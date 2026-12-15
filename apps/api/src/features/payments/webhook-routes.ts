import express, { Router } from 'express';
import { z } from 'zod';

import type { BookingsService } from '@/features/bookings/service';
import { isValidWebhookSignature } from '@/features/payments/razorpay';
import { AppError } from '@/lib/app-error';

const PAID_EVENTS = new Set(['payment.authorized', 'payment.captured', 'order.paid']);

const eventSchema = z.object({
  event: z.string(),
  payload: z.object({
    payment: z.object({ entity: z.object({ order_id: z.string().nullish() }) }).optional(),
  }),
});

export function webhookRoutes(bookings: BookingsService, secret: string | undefined) {
  const router = Router();

  router.post('/webhooks/razorpay', express.raw({ type: () => true, limit: '200kb' }), async (req, res) => {
    const rawBody: unknown = req.body;
    const signature = req.get('x-razorpay-signature');
    const id = req.get('x-razorpay-event-id');
    if (!secret || !signature || !id || !Buffer.isBuffer(rawBody) || !isValidWebhookSignature(rawBody, signature, secret)) {
      throw new AppError(400, 'invalid_signature', 'This message is not from the payment service');
    }

    const payload: unknown = JSON.parse(rawBody.toString('utf8'));
    const { event, payload: content } = eventSchema.parse(payload);
    const orderId = PAID_EVENTS.has(event) ? (content.payment?.entity.order_id ?? null) : null;
    await bookings.handleEvent({ id, type: event, orderId, payload });
    res.status(204).end();
  });

  return router;
}
