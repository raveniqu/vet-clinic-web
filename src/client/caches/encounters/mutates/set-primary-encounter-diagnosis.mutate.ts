import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { SetPrimaryEncounterDiagnosisInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import { setPrimaryEncounterDiagnosisInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export function useSetPrimaryEncounterDiagnosisMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: SetPrimaryEncounterDiagnosisInput) =>
			setPrimaryEncounterDiagnosisInStore(input),
		meta: {
			successToast: "ตั้งเป็นการวินิจฉัยหลักเรียบร้อยแล้ว",
		},
		onSuccess: async (result) => {
			await syncEncountersCache(queryClient, {
				encounterId: result.encounter.encounterId,
			});
		},
	});
}
