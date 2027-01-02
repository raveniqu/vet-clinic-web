import type { WizardStepNumber } from "#/client/shared/hooks/use-multi-step-form";

export interface OwnerConflictFieldError {
	readonly field: "taxId" | "phoneNumber" | "email" | "lineId";
	readonly message: string;
}

export interface OwnerUnprocessableFieldError {
	readonly field: "privacyPolicy";
	readonly step: WizardStepNumber;
	readonly message: string;
}

export function parseOwnerUnprocessableError(
	detail: string,
): OwnerUnprocessableFieldError | null {
	const normalized = detail.toLowerCase();

	if (
		normalized.includes("privacy_policy") ||
		detail.includes("ความเป็นส่วนตัว")
	) {
		return {
			field: "privacyPolicy",
			step: 1,
			message: "ต้องยอมรับนโยบายความเป็นส่วนตัวก่อนบันทึกข้อมูล",
		};
	}

	return null;
}

export function parseOwnerConflictError(
	detail: string,
): OwnerConflictFieldError | null {
	const normalized = detail.toLowerCase();

	if (normalized.includes("tax_id") || normalized.includes("taxid")) {
		return {
			field: "taxId",
			message: "เลขประจำตัวผู้เสียภาษีนี้มีอยู่ในระบบแล้ว",
		};
	}
	if (normalized.includes("phone_no") || normalized.includes("phone")) {
		return {
			field: "phoneNumber",
			message: "เบอร์โทรศัพท์นี้มีอยู่ในระบบแล้ว",
		};
	}
	if (normalized.includes("email")) {
		return {
			field: "email",
			message: "อีเมลนี้มีอยู่ในระบบแล้ว",
		};
	}
	if (normalized.includes("line_id") || normalized.includes("lineid")) {
		return {
			field: "lineId",
			message: "LINE ID นี้มีอยู่ในระบบแล้ว",
		};
	}

	return null;
}
