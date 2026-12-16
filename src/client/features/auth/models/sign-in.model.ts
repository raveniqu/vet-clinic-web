import type { LucideIcon } from "lucide-react";
import { CalendarClock, FileHeart, Pill } from "lucide-react";
import { z } from "zod";
import { signInCredentialsSchema } from "#/shared/schemas/auth/auth-inputs.schema";

export const signInFormSchema = signInCredentialsSchema.extend({
	rememberUsername: z.boolean(),
});

export type SignInFormValues = z.infer<typeof signInFormSchema>;

export const INITIAL_SIGN_IN_FORM_VALUES: SignInFormValues = {
	username: "",
	password: "",
	rememberUsername: false,
};

export type SignInFocusField = "username" | "password";

export interface SignInErrorState {
	readonly title: string;
	readonly description: string;
	readonly focusField: SignInFocusField;
}

export interface ClinicHighlightItem {
	readonly id: string;
	readonly title: string;
	readonly description: string;
	readonly icon: LucideIcon;
}

export const CLINIC_HIGHLIGHTS: readonly ClinicHighlightItem[] = [
	{
		id: "queue-appointments",
		title: "จัดการคิวตรวจและนัดหมายหน้าเคาน์เตอร์",
		description: "ติดตามคิวรอตรวจ การนัดหมายวัคซีน และสถานะห้องตรวจแบบเรียลไทม์",
		icon: CalendarClock,
	},
	{
		id: "emr-history",
		title: "เวชระเบียนเจ้าของและสัตว์เลี้ยงครบถ้วน",
		description: "เข้าถึงประวัติการรักษา น้ำหนัก อาการแพ้ และสมุดวัคซีนได้อย่างรวดเร็ว",
		icon: FileHeart,
	},
	{
		id: "pharmacy-billing",
		title: "จ่ายยา คลังเวชภัณฑ์ และการเงินในจุดเดียว",
		description: "เชื่อมโยงใบสั่งยา การตัดสต็อก และใบเสร็จรับเงินของคลินิกอย่างต่อเนื่อง",
		icon: Pill,
	},
];

export const FORGOT_PASSWORD_STEPS: readonly string[] = [
	"ติดต่อหัวหน้างานหรือผู้ดูแลระบบ IT ประจำคลินิก พร้อมแจ้งชื่อผู้ใช้ (Username) และชื่อ-นามสกุลเพื่อยืนยันตัวตน",
	"รับรหัสผ่านชั่วคราวหรือลิงก์ตั้งรหัสผ่านใหม่จากผู้ดูแลระบบ แล้วกลับมาเข้าสู่ระบบอีกครั้ง",
];

export const REMEMBERED_USERNAME_STORAGE_KEY = "vet-care:remembered-username";

export function readRememberedUsername(): string {
	if (typeof window === "undefined") {
		return "";
	}

	try {
		return window.localStorage.getItem(REMEMBERED_USERNAME_STORAGE_KEY) ?? "";
	} catch {
		return "";
	}
}

export function persistRememberedUsername(
	username: string,
	shouldRemember: boolean,
): void {
	if (typeof window === "undefined") {
		return;
	}

	try {
		if (shouldRemember) {
			window.localStorage.setItem(
				REMEMBERED_USERNAME_STORAGE_KEY,
				username.trim(),
			);
			return;
		}
		window.localStorage.removeItem(REMEMBERED_USERNAME_STORAGE_KEY);
	} catch {
		// Ignore storage quota or private browsing restrictions gracefully
	}
}
