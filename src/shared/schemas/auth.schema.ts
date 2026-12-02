import { z } from "zod";

export const signInCredentialsSchema = z.object({
	username: z
		.string()
		.trim()
		.min(3, "กรุณากรอกรหัสพนักงานหรือชื่อผู้ใช้อย่างน้อย 3 ตัวอักษร")
		.max(64, "รหัสพนักงานหรือชื่อผู้ใช้ต้องไม่เกิน 64 ตัวอักษร"),
	password: z
		.string()
		.min(6, "กรุณากรอกรหัสผ่านอย่างน้อย 6 ตัวอักษร")
		.max(128, "รหัสผ่านต้องไม่เกิน 128 ตัวอักษร"),
});

export type SignInCredentialsInput = z.infer<typeof signInCredentialsSchema>;

export const signInResponseSchema = z.object({
	staffId: z.string().min(1),
	username: z.string().min(1),
	displayName: z.string().min(1),
	roleLabel: z.string().min(1),
});

export type SignInResponse = z.infer<typeof signInResponseSchema>;
