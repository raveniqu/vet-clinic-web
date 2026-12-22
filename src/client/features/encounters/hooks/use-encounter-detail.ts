import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { useCloseEncounterMutation } from "#/client/caches/encounters/mutates/close-encounter.mutate";
import { useConfirmEncounterSafetyMutation } from "#/client/caches/encounters/mutates/confirm-encounter-safety.mutate";
import { useMarkPetDeceasedFromEncounterMutation } from "#/client/caches/encounters/mutates/mark-pet-deceased-from-encounter.mutate";
import { usePivotEncounterTypeMutation } from "#/client/caches/encounters/mutates/pivot-encounter-type.mutate";
import { useTransitionEncounterStatusMutation } from "#/client/caches/encounters/mutates/transition-encounter-status.mutate";
import { getEncounterByIdQuery } from "#/client/caches/encounters/queries/get-encounter-by-id.query";
import { getOwnerByIdQuery } from "#/client/caches/owners/queries/get-owner-by-id.query";
import { getPetAllergyRecordsQuery } from "#/client/caches/pets/queries/get-pet-allergy-records.query";
import { getPetByIdQuery } from "#/client/caches/pets/queries/get-pet-by-id.query";
import { getPetVaccineBookQuery } from "#/client/caches/pets/queries/get-pet-vaccine-book.query";
import { getPetWeightsQuery } from "#/client/caches/pets/queries/get-pet-weights.query";
import { getQueueBoardQuery } from "#/client/caches/queues/queries/get-queue-board.query";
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
	const weightsQuery = useQuery({
		...getPetWeightsQuery(baseDetail.encounter.petId),
		enabled: !isSyntheticPet,
	});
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
	const queueBoardQuery = useQuery(getQueueBoardQuery());

	const merged = useMemo(
		() =>
			mergeEncounterDetailData({
				baseDetail,
				petDetail: petQuery.data,
				petWeights: weightsQuery.data,
				ownerDetail: ownerQuery.data,
				allergyRecords: allergyQuery.data,
				vaccineBook: vaccineBookQuery.data,
				queueBoard: queueBoardQuery.data,
			}),
		[
			allergyQuery.data,
			baseDetail,
			ownerQuery.data,
			petQuery.data,
			queueBoardQuery.data,
			vaccineBookQuery.data,
			weightsQuery.data,
		],
	);

	const transitionStatusMutation = useTransitionEncounterStatusMutation();
	const pivotTypeMutation = usePivotEncounterTypeMutation();
	const confirmSafetyMutation = useConfirmEncounterSafetyMutation();
	const closeEncounterMutation = useCloseEncounterMutation();
	const markDeceasedMutation = useMarkPetDeceasedFromEncounterMutation();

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
	};
}
