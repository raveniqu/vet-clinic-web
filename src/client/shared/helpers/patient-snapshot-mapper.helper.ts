import type { PetCreatedPayload } from "#/client/features/pets/hooks/use-pet-form";
import { formatPetAge } from "#/client/shared/helpers/formatters";
import {
	getOwnerDisplayName,
	isIncompleteEmergencyOwner,
} from "#/client/shared/helpers/owner-display.helper";
import {
	formatSpeciesDisplayLabel,
	resolveCoreSpeciesGroupFromCode,
} from "#/client/shared/helpers/pet-display.helper";
import type { WalkInPetSnapshotInput } from "#/shared/schemas/appointments/appointment-inputs.schema";
import type { OwnerListItem } from "#/shared/schemas/owners/owner-responses.schema";
import type {
	PetDetailResponse,
	PetListItem,
} from "#/shared/schemas/pets/pet-responses.schema";

export interface SelectedPatientSnapshotState {
	readonly petSource: "REGISTRY" | "EMERGENCY_MOCK";
	readonly petSnapshot: WalkInPetSnapshotInput;
}

function parseDelimitedClinicalList(raw: string | null | undefined): string[] {
	if (!raw) return [];
	return raw
		.split(/[,\n]+/)
		.map((item) => item.trim())
		.filter((item) => item.length > 0);
}

export function mapRegistryPetToPatientSnapshotState(
	pet: PetListItem,
	petDetail: PetDetailResponse | null,
	owner: OwnerListItem | null,
): SelectedPatientSnapshotState {
	const ownerIsJuristic =
		owner?.ownerType === "JURISTIC" ||
		pet.owner.prefix === "COMMERCIAL" ||
		pet.owner.prefix === "NON_PROFIT" ||
		pet.owner.prefix === "OTHER";

	const ownerDisplayName = owner
		? getOwnerDisplayName(owner)
		: getOwnerDisplayName({
				ownerType: ownerIsJuristic ? "JURISTIC" : "INDIVIDUAL",
				prefix: pet.owner.prefix,
				firstName: pet.owner.firstName,
				lastName: pet.owner.lastName,
			});

	const allergies = parseDelimitedClinicalList(
		petDetail?.initialAllergyHistory,
	);
	const chronicConditions = parseDelimitedClinicalList(
		petDetail?.initialMedicalHistory,
	);

	return {
		petSource: "REGISTRY",
		petSnapshot: {
			petId: pet.petId,
			petCode: pet.petCode,
			petName: pet.petName,
			speciesName: formatSpeciesDisplayLabel(pet.speciesCode),
			speciesGroup: resolveCoreSpeciesGroupFromCode(pet.speciesCode),
			breedName: pet.breedCode?.trim() || "ไม่ระบุ",
			petStatus: pet.status,
			petDemographics: {
				sex: petDetail?.sex ?? "UNKNOWN",
				reproductiveStatus: pet.reproductiveStatus,
				ageLabel: formatPetAge(
					pet.dateOfBirth,
					pet.isEstimatedDateOfBirth,
					"ไม่ระบุอายุ",
				),
				dateOfBirth: pet.dateOfBirth,
				birthDateIsEstimated: pet.isEstimatedDateOfBirth,
				color: petDetail?.color ?? null,
				initialWeightKg: pet.latestWeightKg,
				temperament: petDetail?.temperament ?? "DOCILE",
				microchipNumber: petDetail?.microchipNumber ?? null,
			},
			clinicalSafety: {
				allergyAssessmentStatus:
					allergies.length > 0 ? "HAS_ALLERGIES" : "UNASSESSED",
				allergies,
				conditionAssessmentStatus:
					chronicConditions.length > 0 ? "HAS_CONDITIONS" : "UNASSESSED",
				chronicConditions,
				criticalAlerts: [],
			},
			ownerId: pet.owner.ownerId,
			ownerCode: owner?.ownerCode ?? `OWN-${pet.owner.ownerId}`,
			ownerName: ownerDisplayName,
			ownerPhone: pet.owner.phoneNumber,
			ownerIsJuristic,
			registrationCompleteness:
				owner && isIncompleteEmergencyOwner(owner)
					? "EMERGENCY_MINIMAL"
					: "COMPLETE",
		},
	};
}

export function mapPetCreatedPayloadToPatientSnapshotState(
	payload: PetCreatedPayload,
	petDetail: PetDetailResponse | null,
): SelectedPatientSnapshotState {
	const rawSpeciesCode =
		petDetail?.speciesCode ?? payload.resolvedSpecies?.speciesCode ?? "OTHER";
	const dateOfBirth =
		petDetail?.dateOfBirth ?? (payload.values.dateOfBirth.trim() || null);
	const isEstimatedDob =
		petDetail?.isEstimatedDateOfBirth ?? payload.values.birthDateIsEstimated;

	const parsedWeight = Number(payload.values.weight.trim());
	const fallbackWeight =
		Number.isFinite(parsedWeight) && parsedWeight > 0 ? parsedWeight : null;

	const allergies = parseDelimitedClinicalList(
		petDetail?.initialAllergyHistory ?? payload.values.allergies,
	);
	const chronicConditions = parseDelimitedClinicalList(
		petDetail?.initialMedicalHistory ?? payload.values.medicalNotes,
	);

	const ownerIsJuristic =
		petDetail?.owner.ownerType === "JURISTIC" ||
		payload.selectedOwnerDetail?.ownerType === "JURISTIC";

	const ownerDisplayName = petDetail
		? getOwnerDisplayName({
				ownerType: petDetail.owner.ownerType,
				prefix: petDetail.owner.prefix,
				firstName: petDetail.owner.firstName,
				lastName: petDetail.owner.lastName,
			})
		: payload.selectedOwnerDetail
			? getOwnerDisplayName(payload.selectedOwnerDetail)
			: (payload.selectedOwnerSummary?.displayName ?? "เจ้าของสัตว์");

	const ownerId =
		petDetail?.owner.ownerId ??
		payload.selectedOwnerSummary?.ownerId ??
		payload.values.ownerId ??
		1;

	return {
		petSource: "REGISTRY",
		petSnapshot: {
			petId: payload.petId,
			petCode: petDetail?.petCode ?? payload.petCode,
			petName: petDetail?.petName ?? payload.values.petName.trim(),
			speciesName: formatSpeciesDisplayLabel(rawSpeciesCode),
			speciesGroup:
				petDetail?.speciesGroup ??
				resolveCoreSpeciesGroupFromCode(rawSpeciesCode),
			breedName:
				petDetail?.breedCode?.trim() ||
				payload.resolvedBreed?.breedCode?.trim() ||
				"ไม่ระบุ",
			petStatus: petDetail?.status ?? "ACTIVE",
			petDemographics: {
				sex: petDetail?.sex ?? payload.values.sex,
				reproductiveStatus:
					petDetail?.reproductiveStatus ?? payload.values.reproductiveStatus,
				ageLabel: formatPetAge(dateOfBirth, isEstimatedDob, "ไม่ระบุอายุ"),
				dateOfBirth,
				birthDateIsEstimated: isEstimatedDob,
				color: petDetail?.color ?? (payload.values.color.trim() || null),
				initialWeightKg:
					petDetail?.latestWeightKg ??
					petDetail?.registrationWeightKg ??
					fallbackWeight,
				temperament: petDetail?.temperament ?? payload.values.temperament,
				microchipNumber:
					petDetail?.microchipNumber ??
					(payload.values.microchipNumber.trim() || null),
			},
			clinicalSafety: {
				allergyAssessmentStatus:
					allergies.length > 0 ? "HAS_ALLERGIES" : "UNASSESSED",
				allergies,
				conditionAssessmentStatus:
					chronicConditions.length > 0 ? "HAS_CONDITIONS" : "UNASSESSED",
				chronicConditions,
				criticalAlerts: [],
			},
			ownerId,
			ownerCode:
				petDetail?.owner.ownerCode ??
				payload.selectedOwnerDetail?.ownerCode ??
				payload.selectedOwnerSummary?.ownerCode ??
				`OWN-${ownerId}`,
			ownerName: ownerDisplayName,
			ownerPhone:
				petDetail?.owner.phoneNumber ??
				payload.selectedOwnerSummary?.phoneNumber ??
				payload.selectedOwnerDetail?.phoneNumber ??
				"",
			ownerIsJuristic,
			registrationCompleteness: "COMPLETE",
		},
	};
}
