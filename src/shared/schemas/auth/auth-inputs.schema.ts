import { z } from "zod";
import {
	AUTH_PASSWORD_MAX_LENGTH,
	AUTH_PASSWORD_MIN_LENGTH,
	AUTH_USERNAME_MAX_LENGTH,
	AUTH_USERNAME_MIN_LENGTH,
} from "./auth-enums.schema";

export const signInCredentialsSchema = z.object({
	username: z
		.string()
		.trim()
		.min(AUTH_USERNAME_MIN_LENGTH, "กรุณากรอกชื่อผู้ใช้ (Username)")
		.max(
			AUTH_USERNAME_MAX_LENGTH,
			`ชื่อผู้ใช้ (Username) ต้องไม่เกิน ${AUTH_USERNAME_MAX_LENGTH} ตัวอักษร`,
		),
	password: z
		.string()
		.min(AUTH_PASSWORD_MIN_LENGTH, "กรุณากรอกรหัสผ่าน")
		.max(
			AUTH_PASSWORD_MAX_LENGTH,
			`รหัสผ่านต้องไม่เกิน ${AUTH_PASSWORD_MAX_LENGTH} ตัวอักษร`,
		),
	rememberMe: z.boolean().default(false),
});

export type SignInCredentialsInput = z.infer<typeof signInCredentialsSchema>;
