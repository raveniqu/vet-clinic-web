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
		.min(
			AUTH_USERNAME_MIN_LENGTH,
			`กรุณากรอกรหัสพนักงานหรือชื่อผู้ใช้อย่างน้อย ${AUTH_USERNAME_MIN_LENGTH} ตัวอักษร`,
		)
		.max(
			AUTH_USERNAME_MAX_LENGTH,
			`รหัสพนักงานหรือชื่อผู้ใช้ต้องไม่เกิน ${AUTH_USERNAME_MAX_LENGTH} ตัวอักษร`,
		),
	password: z
		.string()
		.min(
			AUTH_PASSWORD_MIN_LENGTH,
			`กรุณากรอกรหัสผ่านอย่างน้อย ${AUTH_PASSWORD_MIN_LENGTH} ตัวอักษร`,
		)
		.max(
			AUTH_PASSWORD_MAX_LENGTH,
			`รหัสผ่านต้องไม่เกิน ${AUTH_PASSWORD_MAX_LENGTH} ตัวอักษร`,
		),
});

export type SignInCredentialsInput = z.infer<typeof signInCredentialsSchema>;
