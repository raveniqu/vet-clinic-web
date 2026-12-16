import type { CoreSpeciesGroupDto } from "#/shared/schemas/core/core-enums.schema";
import type { ServiceCatalogItemDto } from "#/shared/schemas/core/core-responses.schema";

export type ServiceVisitIntentHint = "FOLLOW_UP" | "TREATMENT";

const FOLLOW_UP_KEYWORDS = [
	"ติดตาม",
	"ตัดไหม",
	"ดูแผล",
	"recheck",
	"follow-up",
	"follow up",
	"suture",
] as const;

const TREATMENT_KEYWORDS = [
	"ล้างแผล",
	"ทำแผลต่อเนื่อง",
	"ให้น้ำเกลือ",
	"ฉีดยาต่อเนื่อง",
	"dressing",
	"treatment",
] as const;

const CANINE_KEYWORDS = ["สุนัข", "หมา", "canine", "dog", "dhppi"] as const;
const FELINE_KEYWORDS = ["แมว", "feline", "cat", "felv"] as const;
const DOG_CAT_SHARED_KEYWORDS = [
	"พิษสุนัขบ้า",
	"rabies",
	"ขูดหินปูน",
	"ถอนฟัน",
	"เห็บหมัด",
	"หนอนหัวใจ",
	"สัตว์สูงวัย",
	"senior",
] as const;
const EXOTIC_GENERAL_KEYWORDS = ["สัตว์เลี้ยงพิเศษ", "สัตว์เล็ก", "exotic"] as const;
const EXOTIC_RODENT_KEYWORDS = [
	"ฟันแทะ",
	"กระต่าย",
	"rabbit",
	"rodent",
	"hamster",
] as const;
const SPECIALIZED_LOW_FREQUENCY_KEYWORDS = [
	"ไมโครชิป",
	"microchip",
	"ก้อนเนื้อ",
	"เฉพาะจุด",
] as const;

function hasAnyKeyword(text: string, keywords: readonly string[]): boolean {
	return keywords.some((keyword) => text.includes(keyword));
}

export function inferServiceVisitIntentHint(
	service: ServiceCatalogItemDto,
): ServiceVisitIntentHint | null {
	const name = service.serviceName.toLowerCase();

	if (service.categoryCode === "WOUND_CARE") {
		if (hasAnyKeyword(name, TREATMENT_KEYWORDS)) return "TREATMENT";
		if (hasAnyKeyword(name, FOLLOW_UP_KEYWORDS)) return "FOLLOW_UP";
		return null;
	}

	if (service.categoryCode === "MEDICAL_TREATMENT") {
		return "TREATMENT";
	}

	if (hasAnyKeyword(name, FOLLOW_UP_KEYWORDS)) {
		return "FOLLOW_UP";
	}

	return null;
}

export function inferApplicableSpeciesGroups(
	service: ServiceCatalogItemDto,
): readonly CoreSpeciesGroupDto[] | null {
	const name = service.serviceName.toLowerCase();

	if (hasAnyKeyword(name, EXOTIC_RODENT_KEYWORDS)) {
		return hasAnyKeyword(name, EXOTIC_GENERAL_KEYWORDS)
			? ["RABBIT", "HAMSTER", "AVIAN", "SNAKE", "TURTLE", "EXOTIC"]
			: ["RABBIT", "HAMSTER", "EXOTIC"];
	}

	if (hasAnyKeyword(name, EXOTIC_GENERAL_KEYWORDS)) {
		return ["RABBIT", "HAMSTER", "AVIAN", "SNAKE", "TURTLE", "EXOTIC"];
	}

	const isCanine = hasAnyKeyword(name, CANINE_KEYWORDS);
	const isFeline = hasAnyKeyword(name, FELINE_KEYWORDS);

	if (isCanine && isFeline) return ["CANINE", "FELINE"];
	if (isCanine) return ["CANINE"];
	if (isFeline) return ["FELINE"];

	if (hasAnyKeyword(name, DOG_CAT_SHARED_KEYWORDS)) {
		return ["CANINE", "FELINE"];
	}

	return null;
}

export function isFrequentSmallClinicService(
	service: ServiceCatalogItemDto,
): boolean {
	const name = service.serviceName.toLowerCase();
	return !hasAnyKeyword(name, SPECIALIZED_LOW_FREQUENCY_KEYWORDS);
}
