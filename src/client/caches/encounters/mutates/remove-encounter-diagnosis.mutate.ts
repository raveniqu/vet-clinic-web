import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { RemoveEncounterDiagnosisInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import { removeEncounterDiagnosisInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export function useRemoveEncounterDiagnosisMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: RemoveEncounterDiagnosisInput) =>
			removeEncounterDiagnosisInStore(input),
		meta: {
			successToast: "ลบคำวินิจฉัยโรคเรียบร้อยแล้ว",
		},
		onSuccess: async (result) => {
			await syncEncountersCache(queryClient, {
				encounterId: result.encounter.encounterId,
			});
		},
	});
}
