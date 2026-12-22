import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { AddEncounterDiagnosisInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import { addEncounterDiagnosisInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export function useAddEncounterDiagnosisMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: AddEncounterDiagnosisInput) =>
			addEncounterDiagnosisInStore(input),
		meta: {
			successToast: "เพิ่มคำวินิจฉัยโรคเรียบร้อยแล้ว",
		},
		onSuccess: async (result) => {
			await syncEncountersCache(queryClient, {
				encounterId: result.encounter.encounterId,
			});
		},
	});
}
