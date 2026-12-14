import type { WizardStepNumber } from "#/client/shared/hooks/use-multi-step-form";

export interface PetConflictFieldError {
	readonly field: "microchipNumber";
	readonly message: string;
}

export interface PetUnprocessableFieldError {
	readonly field:
		| "ownerId"
		| "petName"
		| "speciesId"
		| "breedId"
		| "dateOfBirth"
		| "weight";
	readonly step: WizardStepNumber;
	readonly message: string;
}

export function parsePetConflictError(
	detail: string,
): PetConflictFieldError | null {
	const normalized = detail.toLowerCase();
	if (normalized.includes("microchip")) {
		return {
			field: "microchipNumber",
			message: "หมายเลขไมโครชิปนี้ถูกลงทะเบียนกับสัตว์เลี้ยงตัวอื่นในระบบแล้ว",
		};
	}
	return null;
}

export function parsePetUnprocessableError(
	detail: string,
): PetUnprocessableFieldError | null {
	const normalized = detail.toLowerCase();

	if (normalized.includes("owner")) {
		return {
			field: "ownerId",
			step: 1,
			message: "ไม่พบเจ้าของสัตว์เลี้ยงที่เลือก หรือเจ้าของอาจถูกลบออกจากระบบแล้ว",
		};
	}
	if (normalized.includes("breed")) {
		return {
			field: "breedId",
			step: 1,
			message: "สายพันธุ์ที่เลือกไม่ตรงกับชนิดสัตว์ กรุณาเลือกใหม่อีกครั้ง",
		};
	}
	if (normalized.includes("species")) {
		return {
			field: "speciesId",
			step: 1,
			message: "ไม่พบชนิดสัตว์ที่เลือกในระบบ",
		};
	}
	if (
		normalized.includes("date_of_birth") ||
		normalized.includes("estimated")
	) {
		return {
			field: "dateOfBirth",
			step: 1,
			message: "วันเกิดไม่ถูกต้อง หรือต้องไม่เป็นวันในอนาคต",
		};
	}
	if (normalized.includes("weight")) {
		return {
			field: "weight",
			step: 1,
			message: "น้ำหนักแรกรับต้องมากกว่า 0 และไม่เกิน 9,999.999 กก.",
		};
	}
	if (normalized.includes("name")) {
		return {
			field: "petName",
			step: 1,
			message: "กรุณาระบุชื่อสัตว์เลี้ยงให้ถูกต้อง",
		};
	}

	return null;
}
