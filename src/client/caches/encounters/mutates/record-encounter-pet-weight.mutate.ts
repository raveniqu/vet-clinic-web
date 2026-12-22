import { useMutation, useQueryClient } from "@tanstack/react-query";
import { petsKeys } from "#/client/caches/pets/keys";
import { recordSyntheticPetWeightInStore } from "#/client/caches/pets/mocks/pet-weights.mock-store";
import { isSyntheticMockPet } from "#/client/shared/helpers/mock-patient-guard.helper";
import { recordPetWeightFn } from "#/server-functions/pets/record-pet-weight.fn";
import { getNowBangkokIsoDateTime } from "#/shared/helpers/bangkok-date.helper";
import type { RecordPetWeightInput } from "#/shared/schemas/pets/pet-inputs.schema";
import { encounterKeys } from "../keys";
import { syncEncounterPetWeightSummaryInStore } from "../mocks/encounters.mock-store";

export interface RecordEncounterPetWeightMutationInput
	extends RecordPetWeightInput {
	readonly encounterId: number;
	readonly petName: string;
	readonly petCode?: string | null;
}

export interface RecordEncounterPetWeightMutationResult {
	readonly petName: string;
	readonly weightKg: number;
	readonly measuredAt: string;
}

export function useRecordEncounterPetWeightMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: async (
			input: RecordEncounterPetWeightMutationInput,
		): Promise<RecordEncounterPetWeightMutationResult> => {
			const measuredAt = input.measuredAt ?? getNowBangkokIsoDateTime();
			const isSynthetic = isSyntheticMockPet({
				petId: input.petId,
				petCode: input.petCode,
			});

			if (isSynthetic) {
				await recordSyntheticPetWeightInStore({
					petId: input.petId,
					newWeightKg: input.newWeightKg,
					measuredAt,
				});
				await syncEncounterPetWeightSummaryInStore({
					encounterId: input.encounterId,
					petId: input.petId,
					newWeightKg: input.newWeightKg,
					measuredAt,
				});
				return {
					petName: input.petName,
					weightKg: input.newWeightKg,
					measuredAt,
				};
			}

			await recordPetWeightFn({
				data: {
					petId: input.petId,
					newWeightKg: input.newWeightKg,
					measuredAt,
				},
			});
			return {
				petName: input.petName,
				weightKg: input.newWeightKg,
				measuredAt,
			};
		},
		meta: {
			successToast: (data) => {
				const result = data as RecordEncounterPetWeightMutationResult;
				return `บันทึกน้ำหนักของ ${result.petName} (${result.weightKg.toFixed(2)} กก.) เรียบร้อยแล้ว`;
			},
		},
		onSuccess: async (_data, variables) => {
			await Promise.all([
				queryClient.invalidateQueries({
					queryKey: petsKeys.weights(variables.petId),
					exact: true,
				}),
				queryClient.invalidateQueries({
					queryKey: petsKeys.detail(variables.petId),
					exact: true,
				}),
				queryClient.invalidateQueries({ queryKey: petsKeys.lists() }),
				queryClient.invalidateQueries({
					queryKey: encounterKeys.detail(variables.encounterId),
					exact: true,
				}),
				queryClient.invalidateQueries({ queryKey: encounterKeys.lists() }),
			]);
		},
	});
}
