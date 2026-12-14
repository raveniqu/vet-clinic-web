import type {
	NewQueueOwnerDraft,
	NewQueuePetDraft,
	PetSpeciesGroup,
	QueueOwnerRecord,
} from "#/client/features/appointments-old/models/queue.model";
import type { PetCreatedPayload } from "#/client/features/pets/hooks/use-pet-form";
import {
	mapOwnerDetailsToSnapshot,
	mapOwnerDetailsToSummary,
} from "#/client/features/pets/models/pet-form.model";
import { formatPetAge } from "#/client/shared/helpers/formatters";
import { getOwnerDisplayName } from "#/client/shared/helpers/owner-display.helper";
import { formatSpeciesDisplayLabel } from "#/client/shared/helpers/pet-display.helper";
import type { OwnerWritePayload } from "#/shared/schemas/owners/owner-inputs.schema";
import type {
	OwnerDetailsResponse,
	OwnerListItem,
} from "#/shared/schemas/owners/owner-responses.schema";

function mapSpeciesCodeToQueueGroup(code: string | undefined): PetSpeciesGroup {
	switch (code?.trim().toUpperCase()) {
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

export function mapOwnerWritePayloadToQueueDraft(
	payload: OwnerWritePayload,
): NewQueueOwnerDraft {
	const displayName =
		payload.ownerType === "INDIVIDUAL"
			? getOwnerDisplayName({
					ownerType: "INDIVIDUAL",
					prefix: payload.prefix,
					firstName: payload.firstName,
					lastName: payload.lastName,
				})
			: payload.firstName.trim();

	return {
		ownerType: payload.ownerType,
		prefix: payload.prefix,
		firstName: payload.firstName.trim(),
		lastName: payload.ownerType === "INDIVIDUAL" ? payload.lastName : null,
		displayName,
		phoneNumber: payload.phoneNumber.replace(/\D/g, ""),
		taxId: payload.taxId,
		dateOfBirth:
			payload.ownerType === "INDIVIDUAL" ? payload.dateOfBirth : null,
		gender: payload.ownerType === "INDIVIDUAL" ? payload.gender : null,
		lineId: payload.lineId,
		email: payload.email,
		acquisitionChannel: payload.acquisitionChannel,
		residentialAddress: payload.addresses.residential,
		consents: payload.consents,
		registrationCompleteness: "COMPLETE",
	};
}

export function mapQueueOwnerToOwnerDetailsResponse(
	owner: QueueOwnerRecord,
	nowIso: string,
	payload: OwnerWritePayload,
): OwnerDetailsResponse {
	const base = {
		ownerId: owner.ownerId,
		ownerCode: owner.ownerCode as OwnerDetailsResponse["ownerCode"],
		firstName: payload.firstName,
		taxId: payload.taxId,
		phoneNumber: payload.phoneNumber,
		lineId: payload.lineId,
		email: payload.email,
		acquisitionChannel: payload.acquisitionChannel,
		addresses: {
			residential: {
				addressId: owner.ownerId * 10 + 1,
				...payload.addresses.residential,
			},
			billing: payload.addresses.billing
				? {
						addressId: owner.ownerId * 10 + 2,
						...payload.addresses.billing,
					}
				: null,
		},
		consents: payload.consents,
		createdAt: nowIso,
		updatedAt: nowIso,
	};

	if (payload.ownerType === "INDIVIDUAL") {
		return {
			...base,
			ownerType: "INDIVIDUAL",
			prefix: payload.prefix,
			lastName: payload.lastName,
			dateOfBirth: payload.dateOfBirth,
			gender: payload.gender,
		};
	}

	return {
		...base,
		ownerType: "JURISTIC",
		prefix: payload.prefix,
		lastName: null,
		dateOfBirth: null,
		gender: null,
	};
}

export function mapQueueOwnerListToPetDialogItems(
	owners: readonly QueueOwnerRecord[],
	nowIso: string,
): readonly OwnerListItem[] {
	return owners.map((owner) => {
		const parts = owner.displayName.split(" ");
		return {
			ownerId: owner.ownerId,
			ownerCode: owner.ownerCode as OwnerListItem["ownerCode"],
			ownerType: "INDIVIDUAL",
			prefix: "MR",
			firstName: parts[0] ?? owner.displayName,
			lastName: parts.slice(1).join(" ") || null,
			phoneNumber: owner.phoneNumber,
			lineId: null,
			email: null,
			taxId: owner.taxId ?? "110XXXXXXX001",
			acquisitionChannel: "WALK_IN",
			defaultAddress: null,
			consents: {
				privacyPolicy: owner.registrationCompleteness !== "EMERGENCY_MINIMAL",
				appointment: owner.registrationCompleteness !== "EMERGENCY_MINIMAL",
			},
			createdAt: nowIso,
		};
	});
}

export function mapQueueOwnerToPetPrefill(
	owner: QueueOwnerRecord,
	nowIso: string,
) {
	const safeTaxId =
		owner.taxId && /^[0-9]{13}$/.test(owner.taxId)
			? owner.taxId
			: "1100000000001";
	const parts = owner.displayName.split(" ");
	const ownerDetails: OwnerDetailsResponse = {
		ownerId: owner.ownerId,
		ownerCode: owner.ownerCode as OwnerDetailsResponse["ownerCode"],
		ownerType: "INDIVIDUAL",
		prefix: "MR",
		firstName: parts[0] ?? owner.displayName,
		lastName: parts.slice(1).join(" ") || null,
		dateOfBirth: null,
		gender: null,
		taxId: safeTaxId,
		phoneNumber: owner.phoneNumber,
		lineId: null,
		email: null,
		acquisitionChannel: "WALK_IN",
		addresses: {
			residential: null,
			billing: null,
		},
		consents: {
			privacyPolicy: owner.registrationCompleteness !== "EMERGENCY_MINIMAL",
			appointment: owner.registrationCompleteness !== "EMERGENCY_MINIMAL",
		},
		createdAt: nowIso,
		updatedAt: nowIso,
	};

	return {
		initialOwnerSummary: mapOwnerDetailsToSummary(ownerDetails),
		initialOwnerDetail: mapOwnerDetailsToSnapshot(ownerDetails),
	};
}

export function mapPetCreatedPayloadToQueueDraft(
	payload: PetCreatedPayload,
): NewQueuePetDraft {
	const rawWeight = payload.values.weight;
	const parsedWeight =
		rawWeight.trim().length > 0 ? Number.parseFloat(rawWeight.trim()) : null;
	const dob = payload.values.dateOfBirth.trim() || null;

	return {
		petName: payload.values.petName.trim(),
		speciesName: payload.resolvedSpecies
			? formatSpeciesDisplayLabel(payload.resolvedSpecies.speciesCode)
			: "สัตว์เลี้ยง",
		speciesGroup: mapSpeciesCodeToQueueGroup(
			payload.resolvedSpecies?.speciesCode,
		),
		breedName: payload.resolvedBreed?.breedCode || "ไม่ระบุสายพันธุ์",
		status: "ACTIVE",
		demographics: {
			sex: payload.values.sex,
			reproductiveStatus: payload.values.reproductiveStatus,
			ageLabel: dob
				? formatPetAge(dob, payload.values.birthDateIsEstimated, "ไม่ระบุอายุ")
				: "ไม่ระบุอายุ",
			dateOfBirth: dob,
			birthDateIsEstimated: payload.values.birthDateIsEstimated,
			color: payload.values.color.trim() || null,
			initialWeightKg:
				parsedWeight !== null && Number.isFinite(parsedWeight)
					? parsedWeight
					: null,
			temperament: payload.values.temperament,
			microchipNumber: payload.values.microchipNumber.trim() || null,
		},
		clinicalSafety: {
			allergyAssessmentStatus: "UNASSESSED",
			allergies: [],
			conditionAssessmentStatus: "UNASSESSED",
			chronicConditions: [],
			criticalAlerts: [],
		},
		registrationCompleteness: "COMPLETE",
	};
}
