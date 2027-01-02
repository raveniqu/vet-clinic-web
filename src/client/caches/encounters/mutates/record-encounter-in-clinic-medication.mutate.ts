import { useMutation, useQueryClient } from "@tanstack/react-query";
import { readMockActorFromQueryClient } from "#/client/caches/shared/mock-actor.helper";
import type { RecordEncounterInClinicMedicationInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import type { EncounterMutationResponse } from "#/shared/schemas/encounters/encounter-responses.schema";
import { recordEncounterInClinicMedicationInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export function useRecordEncounterInClinicMedicationMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: RecordEncounterInClinicMedicationInput) =>
			recordEncounterInClinicMedicationInStore(
				input,
				readMockActorFromQueryClient(queryClient),
			),
		meta: {
			successToast: (data) => {
				const result = data as EncounterMutationResponse;
				return `บันทึกรายการยาและเวชภัณฑ์ที่ใช้ในห้องตรวจของ ${result.encounter.petName} เรียบร้อยแล้ว`;
			},
		},
		onSuccess: async (result) => {
			await syncEncountersCache(queryClient, {
				encounterId: result.encounter.encounterId,
				petId: result.encounter.petId,
			});
		},
	});
}
