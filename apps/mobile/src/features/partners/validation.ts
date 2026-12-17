import { addressSchema, partnerNameSchema, phoneSchema, taxIdSchema } from '@movie-booking/shared';

export const isName = (value: string) => partnerNameSchema.safeParse(value).success;
export const isAddress = (value: string) => addressSchema.safeParse(value).success;
export const isPhone = (value: string) => phoneSchema.safeParse(value).success;
export const isTaxIdOrEmpty = (value: string) => value.trim() === '' || taxIdSchema.safeParse(value).success;
