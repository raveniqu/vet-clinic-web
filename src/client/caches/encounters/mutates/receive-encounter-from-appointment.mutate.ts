import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ReceiveEncounterFromAppointmentInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import type { EncounterMutationResponse } from "#/shared/schemas/encounters/encounter-responses.schema";
import { receiveEncounterFromAppointmentInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export function useReceiveEncounterFromAppointmentMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: ReceiveEncounterFromAppointmentInput) =>
			receiveEncounterFromAppointmentInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as EncounterMutationResponse;
				return `เปิดเคสตรวจรักษา ${result.encounter.encounterNumber} (${result.encounter.petName}) เรียบร้อยแล้ว`;
			},
		},
		onSuccess: async () => {
			await syncEncountersCache(queryClient);
		},
	});
}
