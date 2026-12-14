import { z } from "zod";

export const AUTH_USERNAME_MIN_LENGTH = 3;
export const AUTH_USERNAME_MAX_LENGTH = 64;
export const AUTH_PASSWORD_MIN_LENGTH = 6;
export const AUTH_PASSWORD_MAX_LENGTH = 128;

export const authMockErrorCodeSchema = z.enum([
	"ACCOUNT_LOCKED",
	"INVALID_CREDENTIALS",
	"UNKNOWN",
]);
export type AuthMockErrorCodeDto = z.infer<typeof authMockErrorCodeSchema>;
