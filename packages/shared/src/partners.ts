import { z } from 'zod';

import { emailSchema } from './auth';
import { cinemaStatuses, partnerRoles, partnerStatuses, seatTypes, showtimeFormats } from './enums';
import { seatLayoutTemplateSchema } from './seat-layout';

const hasLetter = (value: string) => /[^\W\d_]|[^\x00-\x7F]/.test(value);
const singleSpaced = z.string().trim().transform((value) => value.replace(/\s+/g, ' '));

const nameSchema = singleSpaced.pipe(z.string().min(2).max(80).refine(hasLetter, 'Use at least one letter'));

export const partnerNameSchema = nameSchema;
export const addressSchema = singleSpaced.pipe(
  z.string().min(10).max(200).refine(hasLetter, 'Use at least one letter'),
);
export const phoneSchema = z
  .string()
  .transform((value) => value.replace(/[\s-]/g, '').replace(/^(\+?91(?=\d{10}$)|0)/, ''))
  .pipe(z.string().regex(/^[6-9]\d{9}$/))
  .transform((digits) => `+91${digits}`);
export const taxIdSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/);
export const screenNameSchema = singleSpaced.pipe(z.string().min(1).max(40));
export const localTimeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

export const cinemaInputSchema = z.object({
  name: nameSchema,
  citySlug: z.string().min(1).max(60),
  address: addressSchema,
});

export const addPartnerBodySchema = z.object({
  ownerEmail: emailSchema,
  legalName: nameSchema,
  displayName: nameSchema,
  contactPhone: phoneSchema,
  taxId: taxIdSchema.optional(),
  cinema: cinemaInputSchema,
});

export const screenInputSchema = z.object({
  name: screenNameSchema,
  formats: z.array(z.enum(showtimeFormats)).min(1).max(showtimeFormats.length),
  layout: seatLayoutTemplateSchema,
});

export const screenUpdateSchema = screenInputSchema.extend({ layout: seatLayoutTemplateSchema.optional() });
export const screenParamsSchema = z.object({ id: z.uuid(), screenId: z.uuid() });
export const cinemaShowParamsSchema = z.object({ id: z.uuid(), showtimeId: z.uuid() });

export const inviteBodySchema = z.object({ email: emailSchema, role: z.enum(['manager', 'staff']) });

export const memberRoleBodySchema = inviteBodySchema.pick({ role: true });
export const memberParamsSchema = z.object({ id: z.uuid(), memberId: z.uuid() });

export const MAX_SHOW_DAYS_AHEAD = 60;
export const MAX_PRICE_MINOR = 1_000_000;

export const showInputSchema = z.object({
  movieId: z.uuid(),
  screenId: z.uuid(),
  date: z.iso.date(),
  time: localTimeSchema,
  language: z.string().regex(/^[a-z]{2}$/),
  format: z.enum(showtimeFormats),
  prices: z.partialRecord(z.enum(seatTypes), z.number().int().min(100).max(MAX_PRICE_MINOR)),
});

export const idParamsSchema = z.object({ id: z.uuid() });
export const dayQuerySchema = z.object({ date: z.iso.date().optional() });
export const movieSearchQuerySchema = z.object({ q: z.string().trim().max(80).default('') });

const partnerScreenSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  formats: z.array(z.enum(showtimeFormats)),
  seatCount: z.number().int(),
  seatTypes: z.array(z.enum(seatTypes)),
});

export const screenDetailsSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  formats: z.array(z.enum(showtimeFormats)),
  gridRows: z.number().int(),
  gridCols: z.number().int(),
  seats: z.array(
    z.object({
      rowLabel: z.string(),
      gridRow: z.number().int(),
      gridCol: z.number().int(),
      seatType: z.enum(seatTypes),
    }),
  ),
  upcomingShows: z.number().int(),
  soldShows: z.number().int(),
});

const partnerCinemaSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  address: z.string(),
  cityName: z.string(),
  status: z.enum(cinemaStatuses),
  screens: z.array(partnerScreenSchema),
});

export const partnerSchema = z.object({
  id: z.uuid(),
  displayName: z.string(),
  status: z.enum(partnerStatuses),
  reviewNote: z.string().nullable(),
  myRole: z.enum(partnerRoles),
  cinemas: z.array(partnerCinemaSchema),
  members: z.array(z.object({ id: z.uuid(), email: z.string(), name: z.string(), role: z.enum(partnerRoles) })),
});

export const cinemaDaySchema = z.object({
  date: z.iso.date(),
  today: z.iso.date(),
  timeZone: z.string(),
  currency: z.string(),
  shows: z.array(
    z.object({
      id: z.uuid(),
      movieTitle: z.string(),
      screenId: z.uuid(),
      screenName: z.string(),
      startsAt: z.iso.datetime(),
      endsAt: z.iso.datetime(),
      canRemove: z.boolean(),
      language: z.string(),
      format: z.enum(showtimeFormats),
      seatsTotal: z.number().int(),
      seatsSold: z.number().int(),
      salesMinor: z.number().int(),
      commissionMinor: z.number().int(),
    }),
  ),
});

export const createdSchema = z.object({ id: z.uuid() });

export const checkInBodySchema = z.object({ code: z.string().trim().min(6).max(100) });

const checkInResults = ['valid', 'already_used', 'too_early', 'show_over', 'cancelled'] as const;

export const CHECK_IN_OPENS_HOURS = 3;

export const checkInResultSchema = z.object({
  result: z.enum(checkInResults),
  reference: z.string(),
  movieTitle: z.string(),
  cinemaName: z.string(),
  screenName: z.string(),
  startsAt: z.iso.datetime(),
  timeZone: z.string(),
  seats: z.array(z.string()),
  checkedInAt: z.iso.datetime().nullable(),
});

export const partnerStatusBodySchema = z
  .object({
    status: z.enum(partnerStatuses),
    note: z.string().trim().max(300).default(''),
  })
  .refine(({ status, note }) => status === 'approved' || note.length > 0, {
    message: 'Give a reason',
    path: ['note'],
  });

export const adminPartnersSchema = z.object({
  partners: z.array(
    z.object({
      id: z.uuid(),
      displayName: z.string(),
      legalName: z.string(),
      contactEmail: z.string(),
      contactPhone: z.string(),
      taxId: z.string().nullable(),
      status: z.enum(partnerStatuses),
      reviewNote: z.string().nullable(),
      createdAt: z.iso.datetime(),
      cinemas: z.array(
        z.object({
          id: z.uuid(),
          name: z.string(),
          address: z.string(),
          cityName: z.string(),
          status: z.enum(cinemaStatuses),
        }),
      ),
    }),
  ),
});

export type CinemaInput = z.infer<typeof cinemaInputSchema>;
export type AddPartnerBody = z.infer<typeof addPartnerBodySchema>;
export type ScreenInput = z.infer<typeof screenInputSchema>;
export type ScreenUpdate = z.infer<typeof screenUpdateSchema>;
export type ScreenDetails = z.infer<typeof screenDetailsSchema>;
export type InviteBody = z.infer<typeof inviteBodySchema>;
export type ShowInput = z.infer<typeof showInputSchema>;
export type Partner = z.infer<typeof partnerSchema>;
export type PartnerCinema = z.infer<typeof partnerCinemaSchema>;
export type CinemaDay = z.infer<typeof cinemaDaySchema>;
export type Created = z.infer<typeof createdSchema>;
export type CheckInResult = z.infer<typeof checkInResultSchema>;
export type PartnerStatusBody = z.infer<typeof partnerStatusBodySchema>;
export type AdminPartners = z.infer<typeof adminPartnersSchema>;
export type AdminPartner = AdminPartners['partners'][number];
