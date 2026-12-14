import type { CoreSpeciesGroupDto } from "#/shared/schemas/core/core-enums.schema";
import type {
	PetReproductiveStatusDto,
	PetSexDto,
	PetSpeciesGroupDto,
	PetStatusDto,
	PetTemperamentDto,
} from "#/shared/schemas/pets/pet-enums.schema";
import type { PetListOwnerSummaryDto } from "#/shared/schemas/pets/pet-responses.schema";
import { getOwnerDisplayName } from "./owner-display.helper";

export function resolveSpeciesGroupFromCode(
	speciesCode: string | null | undefined,
): PetSpeciesGroupDto {
	switch (speciesCode?.trim().toUpperCase()) {
		case "CANINE":
		case "DOG":
		case "สุนัข":
			return "CANINE";
		case "FELINE":
		case "CAT":
		case "แมว":
			return "FELINE";
		default:
			return "EXOTIC";
	}
}

export function resolveCoreSpeciesGroupFromCode(
	speciesCode: string | null | undefined,
): CoreSpeciesGroupDto {
	switch (speciesCode?.trim().toUpperCase()) {
		case "CANINE":
		case "DOG":
		case "สุนัข":
			return "CANINE";
		case "FELINE":
		case "CAT":
		case "แมว":
			return "FELINE";
		case "RABBIT":
		case "กระต่าย":
			return "RABBIT";
		case "HAMSTER":
		case "แฮมสเตอร์":
			return "HAMSTER";
		case "AVIAN":
		case "BIRD":
		case "นก":
			return "AVIAN";
		case "SNAKE":
		case "งู":
			return "SNAKE";
		case "TURTLE":
		case "เต่า":
			return "TURTLE";
		default:
			return "EXOTIC";
	}
}

export function formatSpeciesDisplayLabel(
	speciesCode: string | null | undefined,
): string {
	const trimmed = speciesCode?.trim();
	if (!trimmed) {
		return "ไม่ระบุชนิดสัตว์";
	}

	switch (trimmed.toUpperCase()) {
		case "CANINE":
		case "DOG":
			return "สุนัข";
		case "FELINE":
		case "CAT":
			return "แมว";
		case "RABBIT":
			return "กระต่าย";
		case "HAMSTER":
			return "แฮมสเตอร์";
		case "AVIAN":
		case "BIRD":
			return "นก";
		case "SNAKE":
			return "งู";
		case "TURTLE":
			return "เต่า";
		case "EXOTIC":
			return "สัตว์พิเศษ";
		default:
			return trimmed;
	}
}

export function formatPetOwnerDisplayName(
	owner: Pick<PetListOwnerSummaryDto, "prefix" | "firstName" | "lastName">,
): string {
	const isJuristic =
		owner.prefix === "COMMERCIAL" ||
		owner.prefix === "NON_PROFIT" ||
		owner.prefix === "OTHER";

	return getOwnerDisplayName({
		ownerType: isJuristic ? "JURISTIC" : "INDIVIDUAL",
		prefix: owner.prefix,
		firstName: owner.firstName,
		lastName: owner.lastName,
	});
}

export function getSpeciesBadgeToneClass(group: PetSpeciesGroupDto): string {
	switch (group) {
		case "CANINE":
			return "bg-info/10 text-info";
		case "FELINE":
			return "bg-warning/10 text-warning";
		case "EXOTIC":
			return "bg-primary/10 text-primary";
	}
}

export function formatPetSexLabel(sex: PetSexDto): string {
	switch (sex) {
		case "MALE":
			return "ผู้";
		case "FEMALE":
			return "เมีย";
		case "UNKNOWN":
			return "ไม่ทราบ";
	}
}

export function formatReproductiveStatusLabel(
	status: PetReproductiveStatusDto,
): string {
	switch (status) {
		case "NEUTERED":
			return "ทำหมันแล้ว";
		case "INTACT":
			return "ยังไม่ทำหมัน";
		case "UNKNOWN":
			return "ไม่ทราบสถานะทำหมัน";
	}
}

export function formatPetStatusLabel(status: PetStatusDto): string {
	switch (status) {
		case "ACTIVE":
			return "ปกติ (พร้อมรับบริการ)";
		case "INACTIVE":
			return "ปิดใช้งานชั่วคราว";
		case "LOST":
			return "สูญหาย";
		case "TRANSFERRED":
			return "ย้ายคลินิกถาวร";
		case "DECEASED":
			return "เสียชีวิต";
	}
}

export function formatPetStatusShortLabel(status: PetStatusDto): string {
	switch (status) {
		case "ACTIVE":
			return "ปกติ";
		case "INACTIVE":
			return "ปิดใช้งาน";
		case "LOST":
			return "สูญหาย";
		case "TRANSFERRED":
			return "ย้ายคลินิก";
		case "DECEASED":
			return "เสียชีวิต";
	}
}

export function getPetStatusQueueMeta(status: PetStatusDto): {
	label: string;
	tone: "success" | "ghost" | "negative" | "info";
	canQueue: boolean;
} {
	switch (status) {
		case "ACTIVE":
			return {
				label: formatPetStatusLabel(status),
				tone: "success",
				canQueue: true,
			};
		case "INACTIVE":
			return {
				label: formatPetStatusLabel(status),
				tone: "ghost",
				canQueue: false,
			};
		case "LOST":
			return {
				label: formatPetStatusLabel(status),
				tone: "negative",
				canQueue: false,
			};
		case "TRANSFERRED":
			return {
				label: formatPetStatusLabel(status),
				tone: "info",
				canQueue: false,
			};
		case "DECEASED":
			return {
				label: formatPetStatusLabel(status),
				tone: "ghost",
				canQueue: false,
			};
	}
}

export function formatTemperamentLabel(temperament: PetTemperamentDto): string {
	switch (temperament) {
		case "DOCILE":
			return "เชื่อง / อ่อนโยน";
		case "NERVOUS":
			return "ตื่นกลัว / กังวล";
		case "AGGRESSIVE":
			return "ดุ / ก้าวร้าว";
		case "NEEDS_MUZZLE":
			return "ต้องใส่ตะกร้อครอบปาก";
	}
}

export function formatTemperamentGuidance(
	temperament: PetTemperamentDto,
): string {
	switch (temperament) {
		case "DOCILE":
			return "นิสัยเรียบร้อย จับบังคับได้ตามปกติ";
		case "NERVOUS":
			return "ขี้กลัวและตกใจง่าย ควรเข้าหาอย่างนุ่มนวลและลดเสียงรบกวน";
		case "AGGRESSIVE":
			return "อาจกัดหรือข่วนเมื่อถูกกระตุ้น ควรมีผู้ช่วยจับบังคับที่มีประสบการณ์";
		case "NEEDS_MUZZLE":
			return "ต้องสวมตะกร้อครอบปากหรือปลอกคอกันกัดทุกครั้งเพื่อความปลอดภัยก่อนตรวจ";
	}
}

export function getPetTemperamentMeta(temperament: PetTemperamentDto): {
	label: string;
	tone: "ghost" | "warning" | "negative";
	requiresCaution: boolean;
} {
	switch (temperament) {
		case "DOCILE":
			return {
				label: formatTemperamentLabel(temperament),
				tone: "ghost",
				requiresCaution: false,
			};
		case "NERVOUS":
			return {
				label: formatTemperamentLabel(temperament),
				tone: "warning",
				requiresCaution: true,
			};
		case "AGGRESSIVE":
		case "NEEDS_MUZZLE":
			return {
				label: formatTemperamentLabel(temperament),
				tone: "negative",
				requiresCaution: true,
			};
	}
}
