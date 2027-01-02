import { useMutation, useQueryClient } from "@tanstack/react-query";
import { readMockActorFromQueryClient } from "#/client/caches/shared/mock-actor.helper";
import type { EncounterAdministerPetVaccineInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import type { EncounterMutationResponse } from "#/shared/schemas/encounters/encounter-responses.schema";
import { administerEncounterVaccineInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export function useAdministerEncounterVaccineMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: EncounterAdministerPetVaccineInput) =>
			administerEncounterVaccineInStore(
				input,
				readMockActorFromQueryClient(queryClient),
			),
		meta: {
			successToast: (data) => {
				const result = data as EncounterMutationResponse;
				return `บันทึกการให้วัคซีนของ ${result.encounter.petName} เรียบร้อยแล้ว`;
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
