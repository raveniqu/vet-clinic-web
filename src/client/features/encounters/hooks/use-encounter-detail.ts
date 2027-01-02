import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { getAppointmentsBoardQuery } from "#/client/caches/appointments/queries/get-appointments-board.query";
import { useAddEncounterDiagnosisMutation } from "#/client/caches/encounters/mutates/add-encounter-diagnosis.mutate";
import { useCloseEncounterMutation } from "#/client/caches/encounters/mutates/close-encounter.mutate";
import { useConfirmEncounterSafetyMutation } from "#/client/caches/encounters/mutates/confirm-encounter-safety.mutate";
import { useMarkPetDeceasedFromEncounterMutation } from "#/client/caches/encounters/mutates/mark-pet-deceased-from-encounter.mutate";
import { usePivotEncounterTypeMutation } from "#/client/caches/encounters/mutates/pivot-encounter-type.mutate";
import { useRecordEncounterPetWeightMutation } from "#/client/caches/encounters/mutates/record-encounter-pet-weight.mutate";
import { useRecordVitalSignMutation } from "#/client/caches/encounters/mutates/record-vital-sign.mutate";
import { useRemoveEncounterDiagnosisMutation } from "#/client/caches/encounters/mutates/remove-encounter-diagnosis.mutate";
import { useSaveClinicalNoteMutation } from "#/client/caches/encounters/mutates/save-clinical-note.mutate";
import { useSetPrimaryEncounterDiagnosisMutation } from "#/client/caches/encounters/mutates/set-primary-encounter-diagnosis.mutate";
import { useTransitionEncounterStatusMutation } from "#/client/caches/encounters/mutates/transition-encounter-status.mutate";
import { getEncounterByIdQuery } from "#/client/caches/encounters/queries/get-encounter-by-id.query";
import { getOwnerByIdQuery } from "#/client/caches/owners/queries/get-owner-by-id.query";
import { getPetAllergyRecordsQuery } from "#/client/caches/pets/queries/get-pet-allergy-records.query";
import { getPetByIdQuery } from "#/client/caches/pets/queries/get-pet-by-id.query";
import { getPetVaccineBookQuery } from "#/client/caches/pets/queries/get-pet-vaccine-book.query";
import { getPetWeightsQuery } from "#/client/caches/pets/queries/get-pet-weights.query";
import { getSyntheticPetWeightsQuery } from "#/client/caches/pets/queries/get-synthetic-pet-weights.query";
import {
	isSyntheticMockOwner,
	isSyntheticMockPet,
} from "#/client/shared/helpers/mock-patient-guard.helper";
import { mergeEncounterDetailData } from "../helpers/encounter-detail-merge.helper";

export function useEncounterDetail(encounterId: number) {
	const detailQuery = useSuspenseQuery(getEncounterByIdQuery(encounterId));
	const baseDetail = detailQuery.data;

	const isSyntheticPet = isSyntheticMockPet({
		petId: baseDetail.encounter.petId,
		petCode: baseDetail.encounter.petCode,
	});
	const isSyntheticOwner = isSyntheticMockOwner({
		ownerId: baseDetail.encounter.ownerId,
		ownerCode: baseDetail.encounter.ownerCode,
	});

	const petQuery = useQuery({
		...getPetByIdQuery(baseDetail.encounter.petId),
		enabled: !isSyntheticPet,
	});
	const weightsQuery = useQuery(
		isSyntheticPet
			? getSyntheticPetWeightsQuery(baseDetail.encounter.petId)
			: getPetWeightsQuery(baseDetail.encounter.petId),
	);
	const ownerQuery = useQuery({
		...getOwnerByIdQuery(baseDetail.encounter.ownerId),
		enabled: !isSyntheticOwner,
	});
	const allergyQuery = useQuery(
		getPetAllergyRecordsQuery(baseDetail.encounter.petId),
	);
	const vaccineBookQuery = useQuery(
		getPetVaccineBookQuery(baseDetail.encounter.petId),
	);
	const appointmentsBoardQuery = useQuery(getAppointmentsBoardQuery());

	const merged = useMemo(
		() =>
			mergeEncounterDetailData({
				baseDetail,
				petDetail: petQuery.data,
				petWeights: weightsQuery.data,
				ownerDetail: ownerQuery.data,
				allergyRecords: allergyQuery.data,
				vaccineBook: vaccineBookQuery.data,
				appointmentsBoard: appointmentsBoardQuery.data,
			}),
		[
			allergyQuery.data,
			appointmentsBoardQuery.data,
			baseDetail,
			ownerQuery.data,
			petQuery.data,
			vaccineBookQuery.data,
			weightsQuery.data,
		],
	);

	const transitionStatusMutation = useTransitionEncounterStatusMutation();
	const pivotTypeMutation = usePivotEncounterTypeMutation();
	const confirmSafetyMutation = useConfirmEncounterSafetyMutation();
	const closeEncounterMutation = useCloseEncounterMutation();
	const markDeceasedMutation = useMarkPetDeceasedFromEncounterMutation();
	const recordPetWeightMutation = useRecordEncounterPetWeightMutation();
	const recordVitalSignMutation = useRecordVitalSignMutation();
	const saveClinicalNoteMutation = useSaveClinicalNoteMutation();
	const addDiagnosisMutation = useAddEncounterDiagnosisMutation();
	const setPrimaryDiagnosisMutation = useSetPrimaryEncounterDiagnosisMutation();
	const removeDiagnosisMutation = useRemoveEncounterDiagnosisMutation();

	return {
		merged,
		transitionStatus: transitionStatusMutation.mutateAsync,
		isTransitioningStatus: transitionStatusMutation.isPending,
		pivotType: pivotTypeMutation.mutateAsync,
		isPivotingType: pivotTypeMutation.isPending,
		confirmSafety: confirmSafetyMutation.mutateAsync,
		isConfirmingSafety: confirmSafetyMutation.isPending,
		closeEncounter: closeEncounterMutation.mutateAsync,
		isClosingEncounter: closeEncounterMutation.isPending,
		markPetDeceased: markDeceasedMutation.mutateAsync,
		isMarkingPetDeceased: markDeceasedMutation.isPending,
		recordPetWeight: recordPetWeightMutation.mutateAsync,
		isRecordingPetWeight: recordPetWeightMutation.isPending,
		recordVitalSign: recordVitalSignMutation.mutateAsync,
		isRecordingVitalSign: recordVitalSignMutation.isPending,
		saveClinicalNote: saveClinicalNoteMutation.mutateAsync,
		isSavingClinicalNote: saveClinicalNoteMutation.isPending,
		addDiagnosis: addDiagnosisMutation.mutateAsync,
		isAddingDiagnosis: addDiagnosisMutation.isPending,
		setPrimaryDiagnosis: setPrimaryDiagnosisMutation.mutateAsync,
		isSettingPrimaryDiagnosis: setPrimaryDiagnosisMutation.isPending,
		removeDiagnosis: removeDiagnosisMutation.mutateAsync,
		isRemovingDiagnosis: removeDiagnosisMutation.isPending,
	};
}
