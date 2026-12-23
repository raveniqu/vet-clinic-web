import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ToggleEncounterInClinicMedicationBillableInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import { toggleEncounterInClinicMedicationBillableInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export function useToggleEncounterInClinicMedicationBillableMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: ToggleEncounterInClinicMedicationBillableInput) =>
			toggleEncounterInClinicMedicationBillableInStore(input),
		meta: {
			successToast: "ปรับสถานะการคิดเงินรายการใช้ในห้องตรวจเรียบร้อยแล้ว",
		},
		onSuccess: async (result) => {
			await syncEncountersCache(queryClient, {
				encounterId: result.encounter.encounterId,
				petId: result.encounter.petId,
			});
		},
	});
}
