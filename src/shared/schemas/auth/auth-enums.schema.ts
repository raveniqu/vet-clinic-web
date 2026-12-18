import { z } from "zod";

export const AUTH_USERNAME_MIN_LENGTH = 1;
export const AUTH_USERNAME_MAX_LENGTH = 128;
export const AUTH_PASSWORD_MIN_LENGTH = 1;
export const AUTH_PASSWORD_MAX_LENGTH = 256;

export const authStaffRoleSchema = z.enum(["ADMIN", "RECEPTIONIST"]);
export type AuthStaffRoleDto = z.infer<typeof authStaffRoleSchema>;
