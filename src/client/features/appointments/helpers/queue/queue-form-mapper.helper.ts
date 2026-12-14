import type { WalkInSelectedPetState } from "#/client/features/appointments/models/queue/queue-board.model";
import type {
	QueueDetailEditFormValues,
	WalkInIntakeFormValues,
} from "#/client/features/appointments/models/queue/queue-forms.model";
import type { EmergencyQueueSubmitPayload } from "#/client/features/emergency-registrations/contexts/emergency-registration.context";
import type {
	PetCreatedPayload,
	PetUpdatedPayload,
} from "#/client/features/pets/hooks/use-pet-form";
import { formatPetAge } from "#/client/shared/helpers/formatters";
import {
	getOwnerDisplayName,
	isIncompleteEmergencyOwner,
} from "#/client/shared/helpers/owner-display.helper";
import {
	formatSpeciesDisplayLabel,
	resolveCoreSpeciesGroupFromCode,
} from "#/client/shared/helpers/pet-display.helper";
import type { OwnerWritePayload } from "#/shared/schemas/owners/owner-inputs.schema";
import type { OwnerListItem } from "#/shared/schemas/owners/owner-responses.schema";
import type {
	PetDetailResponse,
	PetListItem,
} from "#/shared/schemas/pets/pet-responses.schema";
import type {
	CompleteEmergencyProfileInput,
	CreateEmergencyWalkInInput,
	CreateWalkInQueueInput,
	UpdateQueueEntryInput,
} from "#/shared/schemas/queues/queue-inputs.schema";
import {
	completeEmergencyProfileInputSchema,
	createEmergencyWalkInInputSchema,
	createWalkInQueueInputSchema,
	updateQueueEntryInputSchema,
} from "#/shared/schemas/queues/queue-inputs.schema";
import type {
	QueueEmergencyClientRecordDto,
	QueueEntryDto,
} from "#/shared/schemas/queues/queue-responses.schema";

function parseDelimitedClinicalList(raw: string | null | undefined): string[] {
	if (!raw) return [];
	return raw
		.split(/[,\n]+/)
		.map((item) => item.trim())
		.filter((item) => item.length > 0);
}

export function mapRegistryPetToWalkInState(
	pet: PetListItem,
	petDetail: PetDetailResponse | null,
	owner: OwnerListItem | null,
): WalkInSelectedPetState {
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
					allergies.length > 0
						? "HAS_ALLERGIES"
						: petDetail
							? "NO_KNOWN_ALLERGIES"
							: "UNASSESSED",
				allergies,
				conditionAssessmentStatus:
					chronicConditions.length > 0
						? "HAS_CONDITIONS"
						: petDetail
							? "NO_KNOWN_CONDITIONS"
							: "UNASSESSED",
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

export function mapPetCreatedPayloadToWalkInState(
	payload: PetCreatedPayload,
	petDetail: PetDetailResponse | null,
): WalkInSelectedPetState {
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
					allergies.length > 0 ? "HAS_ALLERGIES" : "NO_KNOWN_ALLERGIES",
				allergies,
				conditionAssessmentStatus:
					chronicConditions.length > 0
						? "HAS_CONDITIONS"
						: "NO_KNOWN_CONDITIONS",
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

export function mapEmergencyClientToWalkInState(
	record: QueueEmergencyClientRecordDto,
): WalkInSelectedPetState {
	return {
		petSource: "EMERGENCY_MOCK",
		petSnapshot: {
			petId: record.petId,
			petCode: record.petCode,
			petName: record.petName,
			speciesName: record.speciesName,
			speciesGroup: record.speciesGroup,
			breedName: record.breedName,
			petStatus: record.petStatus,
			petDemographics: record.petDemographics,
			clinicalSafety: record.clinicalSafety,
			ownerId: record.ownerId,
			ownerCode: record.ownerCode,
			ownerName: record.ownerName,
			ownerPhone: record.ownerPhone,
			ownerIsJuristic: false,
			registrationCompleteness: record.registrationCompleteness,
		},
	};
}

export function parseSelectVetId(value: string): number | null {
	if (!value || value === "UNASSIGNED") return null;
	const parsed = Number(value);
	return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

export function mapWalkInFormToInput(
	selectedPet: WalkInSelectedPetState,
	values: WalkInIntakeFormValues,
): CreateWalkInQueueInput {
	return createWalkInQueueInputSchema.parse({
		petSource: selectedPet.petSource,
		petSnapshot: selectedPet.petSnapshot,
		priorityLevel: values.priorityLevel,
		visitReason: values.visitReason,
		veterinarianId: parseSelectVetId(values.veterinarianId),
		notes: values.notes.trim() || null,
	});
}

export function mapEmergencyRegistrationToQueueInput(
	payload: EmergencyQueueSubmitPayload,
): CreateEmergencyWalkInInput {
	const { registration, values, resolvedSpeciesCode } = payload;
	const fallbackSpeciesCode =
		values.speciesQuickPick === "DOG"
			? "DOG"
			: values.speciesQuickPick === "CAT"
				? "CAT"
				: "EXOTIC";
	const speciesCode = resolvedSpeciesCode ?? fallbackSpeciesCode;

	const ownerDisplayName = getOwnerDisplayName({
		ownerType: "INDIVIDUAL",
		prefix: values.prefix,
		firstName: values.firstName.trim(),
		lastName: null,
	});

	return createEmergencyWalkInInputSchema.parse({
		ownerId: registration.ownerId,
		petId: registration.petId,
		ownerName: ownerDisplayName,
		phoneNumber: values.phoneNumber.replace(/\D/g, ""),
		petName: values.petName.trim(),
		speciesName: formatSpeciesDisplayLabel(speciesCode),
		speciesGroup: resolveCoreSpeciesGroupFromCode(speciesCode),
		verbalPrivacyAccepted: true,
		visitReason: values.visitReason.trim(),
		veterinarianId: parseSelectVetId(values.veterinarianId),
		notes: values.notes.trim() || null,
	});
}

export function mapUpdatedOwnerPayloadToCompleteProfileInput(
	entry: QueueEntryDto,
	payload: OwnerWritePayload,
): CompleteEmergencyProfileInput {
	const ownerName = getOwnerDisplayName({
		ownerType: payload.ownerType,
		prefix: payload.prefix,
		firstName: payload.firstName,
		lastName: payload.ownerType === "INDIVIDUAL" ? payload.lastName : null,
	});

	return completeEmergencyProfileInputSchema.parse({
		queueEntryId: entry.queueEntryId,
		ownerId: entry.ownerId,
		petId: entry.petId,
		markComplete: false,
		ownerName,
		ownerPhone: payload.phoneNumber,
	});
}

export function mapUpdatedPetPayloadToCompleteProfileInput(
	entry: QueueEntryDto,
	payload: PetUpdatedPayload,
): CompleteEmergencyProfileInput {
	const rawSpeciesCode = payload.resolvedSpecies?.speciesCode ?? null;
	const dateOfBirth = payload.values.dateOfBirth.trim() || null;
	const birthDateIsEstimated =
		dateOfBirth !== null ? payload.values.birthDateIsEstimated : false;
	const color = payload.values.color.trim() || null;
	const microchipNumber = payload.values.microchipNumber.trim() || null;

	const ownerName = payload.selectedOwnerDetail
		? getOwnerDisplayName({
				ownerType: payload.selectedOwnerDetail.ownerType,
				prefix: payload.selectedOwnerDetail.prefix,
				firstName: payload.selectedOwnerDetail.firstName,
				lastName: payload.selectedOwnerDetail.lastName,
			})
		: undefined;

	return completeEmergencyProfileInputSchema.parse({
		queueEntryId: entry.queueEntryId,
		ownerId: entry.ownerId,
		petId: entry.petId,
		markComplete: true,
		ownerName,
		ownerPhone: payload.selectedOwnerDetail?.phoneNumber,
		petName: payload.values.petName.trim(),
		speciesName: rawSpeciesCode
			? formatSpeciesDisplayLabel(rawSpeciesCode)
			: entry.speciesName,
		speciesGroup: rawSpeciesCode
			? resolveCoreSpeciesGroupFromCode(rawSpeciesCode)
			: entry.speciesGroup,
		breedName:
			payload.resolvedBreed?.breedCode.trim() ||
			(payload.values.breedId === null ? "ไม่ระบุ" : entry.breedName),
		petDemographics: {
			sex: payload.values.sex,
			reproductiveStatus: payload.values.reproductiveStatus,
			ageLabel: formatPetAge(dateOfBirth, birthDateIsEstimated, "ไม่ระบุอายุ"),
			dateOfBirth,
			birthDateIsEstimated,
			color,
			initialWeightKg: entry.petDemographics.initialWeightKg,
			temperament: payload.values.temperament,
			microchipNumber,
		},
	});
}

export function mapDetailEditFormToInput(
	queueEntryId: number,
	values: QueueDetailEditFormValues,
): UpdateQueueEntryInput {
	return updateQueueEntryInputSchema.parse({
		queueEntryId,
		priorityLevel: values.priorityLevel,
		veterinarianId: parseSelectVetId(values.veterinarianId),
		visitReason: values.visitReason,
		notes: values.notes.trim() || null,
	});
}
