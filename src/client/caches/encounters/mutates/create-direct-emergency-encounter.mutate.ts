import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CreateDirectEmergencyEncounterInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import type { EncounterMutationResponse } from "#/shared/schemas/encounters/encounter-responses.schema";
import { createDirectEmergencyEncounterInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export function useCreateDirectEmergencyEncounterMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: CreateDirectEmergencyEncounterInput) =>
			createDirectEmergencyEncounterInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as EncounterMutationResponse;
				return `เปิดเคสฉุกเฉินตรง ${result.encounter.encounterNumber} (${result.encounter.petName}) เรียบร้อยแล้ว`;
			},
		},
		onSuccess: async () => {
			await syncEncountersCache(queryClient);
		},
	});
}
