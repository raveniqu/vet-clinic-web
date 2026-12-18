import { z } from "zod";
import {
	AUTH_PASSWORD_MAX_LENGTH,
	AUTH_PASSWORD_MIN_LENGTH,
	AUTH_USERNAME_MAX_LENGTH,
	AUTH_USERNAME_MIN_LENGTH,
} from "#/shared/schemas/auth/auth-enums.schema";

export const authApiLoginRequestSchema = z.strictObject({
	username: z
		.string()
		.min(AUTH_USERNAME_MIN_LENGTH)
		.max(AUTH_USERNAME_MAX_LENGTH),
	password: z
		.string()
		.min(AUTH_PASSWORD_MIN_LENGTH)
		.max(AUTH_PASSWORD_MAX_LENGTH),
	remember_me: z.boolean(),
});
export type AuthApiLoginRequest = z.infer<typeof authApiLoginRequestSchema>;

export const authApiStaffRoleSchema = z.enum(["ADMIN", "RECEPTIONIST"]);
export type AuthApiStaffRole = z.infer<typeof authApiStaffRoleSchema>;

export const authApiMeResponseSchema = z.object({
	id: z.int().positive(),
	username: z.string().min(1),
	full_name: z.string().min(1),
	role: authApiStaffRoleSchema,
});
export type AuthApiMeResponse = z.infer<typeof authApiMeResponseSchema>;
