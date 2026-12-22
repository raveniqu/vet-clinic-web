import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { PivotEncounterTypeInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import type { EncounterMutationResponse } from "#/shared/schemas/encounters/encounter-responses.schema";
import { pivotEncounterTypeInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export function usePivotEncounterTypeMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: PivotEncounterTypeInput) =>
			pivotEncounterTypeInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as EncounterMutationResponse;
				return `ปรับประเภทการรักษาเคส ${result.encounter.encounterNumber} เรียบร้อยแล้ว`;
			},
		},
		onSuccess: async (result) => {
			await syncEncountersCache(queryClient, {
				encounterId: result.encounter.encounterId,
			});
		},
	});
}
