import type {
	AcquisitionChannelDto,
	OwnerGenderDto,
	OwnerPrefixDto,
	OwnerTypeDto,
} from "#/shared/schemas/owners/owner-enums.schema";
import type {
	OwnerAddressDto,
	OwnerSummaryAddressDto,
} from "#/shared/schemas/owners/owner-responses.schema";

export const OWNER_TYPE_LABEL_MAP: Record<OwnerTypeDto, string> = {
	INDIVIDUAL: "บุคคลธรรมดา",
	JURISTIC: "นิติบุคคล",
};

export const PREFIX_LABEL_MAP: Record<OwnerPrefixDto, string> = {
	MR: "นาย",
	MRS: "นาง",
	MS: "นางสาว",
	COMMERCIAL: "บริษัท / ห้างหุ้นส่วน",
	NON_PROFIT: "มูลนิธิ / สมาคม",
	OTHER: "นิติบุคคลอื่น ๆ",
};

export const GENDER_LABEL_MAP: Record<OwnerGenderDto, string> = {
	MALE: "ชาย",
	FEMALE: "หญิง",
	OTHER: "อื่น ๆ",
};

export const ACQUISITION_CHANNEL_LABEL_MAP: Record<
	AcquisitionChannelDto,
	string
> = {
	WALK_IN: "มาที่คลินิกโดยตรง",
	LINE_OA: "LINE OA",
	WEB_PORTAL: "เว็บไซต์",
	REFERRAL: "คนรู้จักแนะนำ",
	SOCIAL_MEDIA: "โซเชียลมีเดีย",
	CAMPAIGN: "แคมเปญ / โฆษณา",
};

export type OwnerDisplayIdentity = {
	ownerType: OwnerTypeDto;
	prefix: OwnerPrefixDto;
	firstName: string;
	lastName: string | null;
};

export function hasNonEmptyText(
	value: string | null | undefined,
): value is string {
	return typeof value === "string" && value.trim().length > 0;
}

export function getOwnerDisplayName(owner: OwnerDisplayIdentity): string {
	if (owner.ownerType === "JURISTIC") {
		return owner.firstName.trim();
	}

	const parts = [
		PREFIX_LABEL_MAP[owner.prefix],
		owner.firstName,
		owner.lastName ?? "",
	];
	return parts.filter((part) => part.trim().length > 0).join(" ");
}

export function getOwnerInitials(owner: {
	firstName: string;
	lastName: string | null;
}): string {
	const first = Array.from(owner.firstName.trim())[0] ?? "";
	const last = Array.from((owner.lastName ?? "").trim())[0] ?? "";

	if (first && last) {
		return `${first}${last}`.toUpperCase();
	}

	const compact = Array.from(owner.firstName.replace(/\s+/g, ""));
	return compact.slice(0, 2).join("").toUpperCase() || "จข";
}

export function formatGenderLabel(
	gender: OwnerGenderDto | null | undefined,
): string {
	if (!gender) return "—";
	return GENDER_LABEL_MAP[gender];
}

export function formatAddressArea(
	address: OwnerSummaryAddressDto | OwnerAddressDto | null | undefined,
): string {
	if (!address) return "";
	return [address.district, address.province]
		.filter((part) => part.trim().length > 0)
		.join(", ");
}

export function formatFullAddress(
	address: OwnerSummaryAddressDto | OwnerAddressDto | null | undefined,
): string {
	if (!address) return "—";
	const parts = [
		address.addressLine,
		address.subdistrict,
		address.district,
		address.province,
		address.postalCode,
	].filter((part) => part.trim().length > 0);
	return parts.length > 0 ? parts.join(", ") : "—";
}

export function isIncompleteEmergencyOwner(owner: {
	ownerType: OwnerTypeDto;
	taxId: string | null;
	consents: { privacyPolicy: boolean };
	addresses?: { residential: OwnerAddressDto | null };
}): boolean {
	if (owner.ownerType !== "INDIVIDUAL") {
		return false;
	}
	// Normal 2-step registration sends privacyPolicy: true with optional taxId/address;
	// emergency registration leaves privacyPolicy: false until Backend exposes registrationCompleteness.
	return !owner.consents.privacyPolicy;
}

export function formatAcquisitionChannelLabel(
	channel: AcquisitionChannelDto | null | undefined,
): string {
	if (!channel) return "—";
	return ACQUISITION_CHANNEL_LABEL_MAP[channel];
}
