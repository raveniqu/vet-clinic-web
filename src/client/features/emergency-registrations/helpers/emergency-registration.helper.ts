import type { AppFormSelectOption } from "#/client/shared/components/app-form";
import { getOwnerDisplayName } from "#/client/shared/helpers/owner-display.helper";
import {
	formatSpeciesDisplayLabel,
	resolveSpeciesGroupFromCode,
} from "#/client/shared/helpers/pet-display.helper";
import type { RegisterEmergencyInput } from "#/shared/schemas/emergency-registrations/emergency-registration-inputs.schema";
import { registerEmergencyInputSchema } from "#/shared/schemas/emergency-registrations/emergency-registration-inputs.schema";
import type { OwnerListItem } from "#/shared/schemas/owners/owner-responses.schema";
import type { PetSpeciesItemDto } from "#/shared/schemas/pets/pet-responses.schema";
import type { EmergencyRegistrationFormValues } from "../models/emergency-registration-form.model";

export interface EmergencySpeciesCatalog {
	readonly dogSpeciesId: number | null;
	readonly catSpeciesId: number | null;
	readonly otherSpeciesOptions: readonly AppFormSelectOption[];
	readonly speciesCodeById: ReadonlyMap<number, string>;
}

export interface DuplicatePhoneOwnerCandidate {
	readonly ownerId: number;
	readonly ownerCode: string;
	readonly displayName: string;
	readonly phoneNumber: string;
}

export function resolveEmergencySpeciesCatalog(
	speciesList: readonly PetSpeciesItemDto[],
): EmergencySpeciesCatalog {
	let dogSpeciesId: number | null = null;
	let catSpeciesId: number | null = null;
	const otherOptions: AppFormSelectOption[] = [];
	const fallbackAllOptions: AppFormSelectOption[] = [];
	const speciesCodeById = new Map<number, string>();

	for (const item of speciesList) {
		speciesCodeById.set(item.id, item.speciesCode);
		const group = resolveSpeciesGroupFromCode(item.speciesCode);
		const option: AppFormSelectOption = {
			value: String(item.id),
			label: formatSpeciesDisplayLabel(item.speciesCode),
		};
		fallbackAllOptions.push(option);

		if (group === "CANINE" && dogSpeciesId === null) {
			dogSpeciesId = item.id;
			continue;
		}
		if (group === "FELINE" && catSpeciesId === null) {
			catSpeciesId = item.id;
			continue;
		}
		otherOptions.push(option);
	}

	return {
		dogSpeciesId,
		catSpeciesId,
		otherSpeciesOptions:
			otherOptions.length > 0 ? otherOptions : fallbackAllOptions,
		speciesCodeById,
	};
}

export function mapEmergencyFormToRegisterInput(
	values: EmergencyRegistrationFormValues,
): RegisterEmergencyInput {
	return registerEmergencyInputSchema.parse({
		prefix: values.prefix,
		firstName: values.firstName.trim(),
		phoneNumber: values.phoneNumber.replace(/\D/g, ""),
		petName: values.petName.trim(),
		petSpeciesId: Number(values.petSpeciesId),
	});
}

export function matchOwnerByPhone(
	owners: readonly OwnerListItem[],
	cleanPhone: string,
): DuplicatePhoneOwnerCandidate | null {
	if (!cleanPhone) return null;
	const matched = owners.find(
		(owner) => owner.phoneNumber.replace(/\D/g, "") === cleanPhone,
	);
	if (!matched) return null;

	return {
		ownerId: matched.ownerId,
		ownerCode: matched.ownerCode,
		displayName: getOwnerDisplayName(matched),
		phoneNumber: matched.phoneNumber,
	};
}

export function parseEmergencyConflictMessage(detail: string): string {
	const normalized = detail.toLowerCase();
	if (normalized.includes("phone")) {
		return "เบอร์โทรศัพท์นี้มีประวัติเจ้าของอยู่ในระบบแล้ว ไม่สามารถลงทะเบียนฉุกเฉินซ้ำได้";
	}
	return detail.trim() || "ข้อมูลซ้ำกับรายการที่มีอยู่แล้วในระบบ";
}

export interface EmergencyUnprocessableFieldError {
	readonly field: Extract<keyof EmergencyRegistrationFormValues, string>;
	readonly message: string;
}

export function parseEmergencyUnprocessableError(
	detail: string,
): EmergencyUnprocessableFieldError | null {
	const normalized = detail.toLowerCase();
	if (normalized.includes("species")) {
		return {
			field: "petSpeciesId",
			message: "ไม่พบชนิดสัตว์ที่เลือกในระบบ กรุณาเลือกใหม่อีกครั้ง",
		};
	}
	if (normalized.includes("prefix")) {
		return {
			field: "prefix",
			message: "คำนำหน้าไม่ถูกต้องสำหรับบุคคลธรรมดา",
		};
	}
	if (normalized.includes("pet_name") || normalized.includes("pet name")) {
		return {
			field: "petName",
			message: "ชื่อสัตว์เลี้ยงไม่ถูกต้อง หรือยาวเกินกำหนด",
		};
	}
	if (normalized.includes("first_name") || normalized.includes("first name")) {
		return {
			field: "firstName",
			message: "ชื่อเจ้าของสัตว์ไม่ถูกต้อง หรือยาวเกินกำหนด",
		};
	}
	if (normalized.includes("phone")) {
		return {
			field: "phoneNumber",
			message: "รูปแบบเบอร์โทรศัพท์ไม่ถูกต้อง",
		};
	}
	return null;
}
