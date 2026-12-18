export type AuthStaffRole = "ADMIN" | "RECEPTIONIST";

const AUTH_STAFF_ROLE_SET: ReadonlySet<string> = new Set([
	"ADMIN",
	"RECEPTIONIST",
]);

export const AUTH_STAFF_ROLE_LABELS: Readonly<Record<AuthStaffRole, string>> = {
	ADMIN: "ผู้ดูแลระบบ",
	RECEPTIONIST: "เจ้าหน้าที่หน้าเคาน์เตอร์",
};

export function isAuthStaffRole(value: string): value is AuthStaffRole {
	return AUTH_STAFF_ROLE_SET.has(value);
}
