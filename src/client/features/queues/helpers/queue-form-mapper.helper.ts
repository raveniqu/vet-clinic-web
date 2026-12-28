import type { EmergencyQueueSubmitPayload } from "#/client/features/emergency-registrations/contexts/emergency-registration.context";
import type { PetUpdatedPayload } from "#/client/features/pets/hooks/use-pet-form";
import type {
	QueueDetailEditFormValues,
	WalkInIntakeFormValues,
} from "#/client/features/queues/models/queue-forms.model";
import { formatPetAge } from "#/client/shared/helpers/formatters";
import { getOwnerDisplayName } from "#/client/shared/helpers/owner-display.helper";
import type { SelectedPatientSnapshotState } from "#/client/shared/helpers/patient-snapshot-mapper.helper";
import {
	formatSpeciesDisplayLabel,
	resolveCoreSpeciesGroupFromCode,
} from "#/client/shared/helpers/pet-display.helper";
import type { OwnerWritePayload } from "#/shared/schemas/owners/owner-inputs.schema";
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

export function mapEmergencyClientToWalkInState(
	record: QueueEmergencyClientRecordDto,
): SelectedPatientSnapshotState {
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
	selectedPet: SelectedPatientSnapshotState,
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
