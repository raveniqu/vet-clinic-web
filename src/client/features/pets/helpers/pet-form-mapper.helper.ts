import { getOwnerDisplayName } from "#/client/shared/helpers/owner-display.helper";
import type {
	RegisterPetInput,
	UpdatePetInput,
	UpdatePetPayload,
} from "#/shared/schemas/pets/pet-inputs.schema";
import {
	registerPetInputSchema,
	updatePetPayloadSchema,
} from "#/shared/schemas/pets/pet-inputs.schema";
import type {
	PetDetailOwnerSummaryDto,
	PetDetailResponse,
} from "#/shared/schemas/pets/pet-responses.schema";
import type {
	PetEditableRecord,
	PetFormValues,
	PetOwnerSnapshot,
	SelectedOwnerSummary,
} from "../models/pet-form.model";

export function mapPetRecordToFormValues(
	pet: PetEditableRecord,
): PetFormValues {
	return {
		ownerId: pet.ownerId,
		petName: pet.petName,
		speciesId: pet.speciesId,
		breedId: pet.breedId,
		sex: pet.sex,
		reproductiveStatus: pet.reproductiveStatus,
		birthDateIsEstimated: pet.birthDateIsEstimated,
		dateOfBirth: pet.dateOfBirth,
		color: pet.color,
		weight: pet.weight,
		microchipNumber: pet.microchipNumber,
		temperament: pet.temperament,
		allergies: pet.allergies,
		medicalNotes: pet.medicalNotes,
	};
}

export function mapPetDetailOwnerToSummary(
	owner: PetDetailOwnerSummaryDto,
): SelectedOwnerSummary {
	return {
		ownerId: owner.ownerId,
		ownerCode: owner.ownerCode,
		displayName: getOwnerDisplayName({
			ownerType: owner.ownerType,
			prefix: owner.prefix,
			firstName: owner.firstName,
			lastName: owner.lastName,
		}),
		phoneNumber: owner.phoneNumber,
	};
}

export function mapPetDetailOwnerToSnapshot(
	owner: PetDetailOwnerSummaryDto,
): PetOwnerSnapshot {
	return {
		ownerId: owner.ownerId,
		ownerCode: owner.ownerCode,
		ownerType: owner.ownerType,
		prefix: owner.prefix,
		firstName: owner.firstName,
		lastName: owner.lastName,
		phoneNumber: owner.phoneNumber,
		lineId: owner.lineId,
		email: owner.email,
		residentialAddress: owner.residentialAddress,
	};
}

export function mapPetDetailsToFormValues(
	pet: PetDetailResponse,
): PetFormValues {
	return {
		ownerId: pet.owner.ownerId,
		petName: pet.petName,
		speciesId: pet.speciesId,
		breedId: pet.breedId,
		sex: pet.sex,
		reproductiveStatus: pet.reproductiveStatus,
		birthDateIsEstimated: pet.isEstimatedDateOfBirth,
		dateOfBirth: pet.dateOfBirth ?? "",
		color: pet.color ?? "",
		weight:
			pet.registrationWeightKg !== null ? String(pet.registrationWeightKg) : "",
		microchipNumber: pet.microchipNumber ?? "",
		temperament: pet.temperament,
		allergies: pet.initialAllergyHistory ?? "",
		medicalNotes: pet.initialMedicalHistory ?? "",
	};
}

function mapCommonPetFormValues(values: PetFormValues): UpdatePetPayload {
	if (!values.ownerId || values.ownerId <= 0) {
		throw new Error("ownerId is required.");
	}
	const trimmedDob = values.dateOfBirth.trim();
	const trimmedColor = values.color.trim();
	const trimmedMicrochip = values.microchipNumber.trim();

	return updatePetPayloadSchema.parse({
		ownerId: values.ownerId,
		name: values.petName.trim(),
		speciesId: values.speciesId,
		breedId: values.breedId,
		sex: values.sex,
		reproductiveStatus: values.reproductiveStatus,
		dateOfBirth: trimmedDob.length > 0 ? trimmedDob : null,
		isEstimatedDateOfBirth:
			trimmedDob.length > 0 ? values.birthDateIsEstimated : false,
		color: trimmedColor.length > 0 ? trimmedColor : null,
		temperament: values.temperament,
		microchipNumber: trimmedMicrochip.length > 0 ? trimmedMicrochip : null,
	});
}

export function mapPetFormValuesToRegisterInput(
	values: PetFormValues,
): RegisterPetInput {
	const trimmedWeight = values.weight.trim();
	const parsedWeight =
		trimmedWeight.length > 0 ? Number.parseFloat(trimmedWeight) : null;
	const trimmedAllergies = values.allergies.trim();
	const trimmedNotes = values.medicalNotes.trim();

	return registerPetInputSchema.parse({
		...mapCommonPetFormValues(values),
		initialAllergyHistory:
			trimmedAllergies.length > 0 ? trimmedAllergies : null,
		initialMedicalHistory: trimmedNotes.length > 0 ? trimmedNotes : null,
		registrationWeightKg:
			parsedWeight !== null && Number.isFinite(parsedWeight)
				? parsedWeight
				: null,
	});
}

export function mapPetFormValuesToUpdateInput(
	petId: number,
	values: PetFormValues,
): UpdatePetInput {
	return {
		petId,
		payload: mapCommonPetFormValues(values),
	};
}

export function formatMicrochipNumber(
	value: string | undefined | null,
): string {
	if (!value) return "";
	const digits = value.replace(/\D/g, "").slice(0, 15);
	const groups = digits.match(/.{1,3}/g);
	return groups ? groups.join("-") : digits;
}
