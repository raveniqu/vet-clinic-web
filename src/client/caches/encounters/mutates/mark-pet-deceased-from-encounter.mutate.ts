import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isSyntheticMockPet } from "#/client/shared/helpers/mock-patient-guard.helper";
import { updatePetStatusFn } from "#/server-functions/pets/update-pet-status.fn";
import type { MarkPetDeceasedFromEncounterInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import type { EncounterMutationResponse } from "#/shared/schemas/encounters/encounter-responses.schema";
import { markPetDeceasedFromEncounterInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export interface MarkPetDeceasedFromEncounterMutationInput
	extends MarkPetDeceasedFromEncounterInput {
	readonly petId: number;
	readonly petCode?: string | null;
}

export function useMarkPetDeceasedFromEncounterMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (input: MarkPetDeceasedFromEncounterMutationInput) => {
			const isSynthetic = isSyntheticMockPet({
				petId: input.petId,
				petCode: input.petCode,
			});
			if (!isSynthetic) {
				await updatePetStatusFn({
					data: {
						petId: input.petId,
						status: "DECEASED",
					},
				});
			}

			return markPetDeceasedFromEncounterInStore({
				encounterId: input.encounterId,
				reason: input.reason,
			});
		},
		meta: {
			successToast: (data) => {
				const result = data as EncounterMutationResponse;
				return `บันทึกสถานะสัตว์เลี้ยงเสียชีวิต (${result.encounter.petName}) และยกเลิกรายการในอนาคตเรียบร้อยแล้ว`;
			},
		},
		onSuccess: async (result) => {
			await syncEncountersCache(queryClient, {
				encounterId: result.encounter.encounterId,
				petId: result.encounter.petId,
				syncPetRecordStatus: true,
			});
		},
	});
}
