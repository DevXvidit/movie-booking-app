import { randomBytes, randomInt } from 'node:crypto';

const READABLE = '23456789ABCDEFGHJKMNPQRSTVWXYZ';

export function newBookingReference(): string {
  return `BK${Array.from({ length: 6 }, () => READABLE[randomInt(READABLE.length)]).join('')}`;
}

export function newTicketCode(): string {
  return randomBytes(24).toString('base64url');
}
