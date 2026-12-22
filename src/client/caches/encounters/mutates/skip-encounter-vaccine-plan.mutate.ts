import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { EncounterSkipPetVaccinePlanInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import { skipEncounterVaccinePlanInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export function useSkipEncounterVaccinePlanMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: EncounterSkipPetVaccinePlanInput) =>
			skipEncounterVaccinePlanInStore(input),
		meta: {
			successToast: "บันทึกการข้ามรอบแผนวัคซีนเรียบร้อยแล้ว",
		},
		onSuccess: async (result) => {
			await syncEncountersCache(queryClient, {
				encounterId: result.encounter.encounterId,
				petId: result.encounter.petId,
			});
		},
	});
}
