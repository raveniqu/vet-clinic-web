import type { AppointmentSelectedPatientState } from "#/client/features/appointments/models/appointment/appointment.model";
import type { PetCreatedPayload } from "#/client/features/pets/hooks/use-pet-form";
import type { SelectedPatientSnapshotState } from "#/client/shared/helpers/patient-snapshot-mapper.helper";
import {
	mapPetCreatedPayloadToPatientSnapshotState,
	mapRegistryPetToPatientSnapshotState,
} from "#/client/shared/helpers/patient-snapshot-mapper.helper";
import type {
	OwnerDetailsResponse,
	OwnerListItem,
} from "#/shared/schemas/owners/owner-responses.schema";
import type {
	PetDetailResponse,
	PetListItem,
} from "#/shared/schemas/pets/pet-responses.schema";

function toAppointmentSelectedPatientState(
	walkInState: SelectedPatientSnapshotState,
	ownerContact: {
		lineId?: string | null;
		email?: string | null;
		appointmentConsent?: boolean;
	} | null,
): AppointmentSelectedPatientState {
	const snapshot = walkInState.petSnapshot;
	return {
		ownerId: snapshot.ownerId,
		petId: snapshot.petId,
		petStatus: snapshot.petStatus,
		patientSnapshot: {
			ownerCode: snapshot.ownerCode,
			ownerName: snapshot.ownerName,
			ownerPhone: snapshot.ownerPhone,
			ownerLineId: ownerContact?.lineId ?? null,
			ownerEmail: ownerContact?.email ?? null,
			ownerAppointmentConsent: ownerContact?.appointmentConsent ?? true,
			petCode: snapshot.petCode,
			petName: snapshot.petName,
			speciesName: snapshot.speciesName,
			speciesGroup: snapshot.speciesGroup,
			breedName: snapshot.breedName,
			petAgeLabel: snapshot.petDemographics.ageLabel,
			petStatus: snapshot.petStatus,
			petTemperament: snapshot.petDemographics.temperament,
		},
		allergies: snapshot.clinicalSafety.allergies,
		chronicConditions: snapshot.clinicalSafety.chronicConditions,
		criticalAlerts: snapshot.clinicalSafety.criticalAlerts,
	};
}

export function mapRegistryPetToAppointmentPatient(
	pet: PetListItem,
	petDetail: PetDetailResponse | null,
	owner: OwnerListItem | null,
): AppointmentSelectedPatientState {
	const walkInState = mapRegistryPetToPatientSnapshotState(
		pet,
		petDetail,
		owner,
	);
	return toAppointmentSelectedPatientState(walkInState, {
		lineId: owner?.lineId ?? null,
		email: owner?.email ?? null,
		appointmentConsent: owner?.consents.appointment ?? true,
	});
}

export function mapCreatedPetToAppointmentPatient(
	payload: PetCreatedPayload,
	petDetail: PetDetailResponse | null,
	owner: OwnerListItem | OwnerDetailsResponse | null,
): AppointmentSelectedPatientState {
	const walkInState = mapPetCreatedPayloadToPatientSnapshotState(
		payload,
		petDetail,
	);
	return toAppointmentSelectedPatientState(walkInState, {
		lineId: owner?.lineId ?? null,
		email: owner?.email ?? null,
		appointmentConsent: owner?.consents.appointment ?? true,
	});
}
