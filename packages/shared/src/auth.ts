import { z } from 'zod';

import { partnerRoles, partnerStatuses, platformRoles } from './enums';

export const LOGIN_CODE_LENGTH = 6;

export const emailSchema = z.string().trim().toLowerCase().pipe(z.email().max(254));
export const loginCodeSchema = z
  .string()
  .trim()
  .regex(new RegExp(`^\\d{${LOGIN_CODE_LENGTH}}$`));
export const userNameSchema = z.string().trim().min(1).max(80);

export const sendCodeBodySchema = z.object({ email: emailSchema });
export const loginBodySchema = z.object({ email: emailSchema, code: loginCodeSchema });
export const updateMeBodySchema = z.object({ name: userNameSchema });

const membershipSchema = z.object({
  partnerId: z.uuid(),
  partnerName: z.string(),
  partnerStatus: z.enum(partnerStatuses),
  role: z.enum(partnerRoles),
});

export const currentUserSchema = z.object({
  id: z.uuid(),
  email: z.string(),
  name: z.string(),
  platformRole: z.enum(platformRoles),
  memberships: z.array(membershipSchema),
});

export const loginResultSchema = z.object({ token: z.string().min(1), user: currentUserSchema });

export type CurrentUser = z.infer<typeof currentUserSchema>;
export type LoginResult = z.infer<typeof loginResultSchema>;
