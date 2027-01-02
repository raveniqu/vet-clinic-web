import { useMutation, useQueryClient } from "@tanstack/react-query";
import { readMockActorFromQueryClient } from "#/client/caches/shared/mock-actor.helper";
import type { ReviewDiagnosticOrderInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import type { EncounterMutationResponse } from "#/shared/schemas/encounters/encounter-responses.schema";
import { reviewDiagnosticOrderInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export function useReviewDiagnosticOrderMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: ReviewDiagnosticOrderInput) =>
			reviewDiagnosticOrderInStore(
				input,
				readMockActorFromQueryClient(queryClient),
			),
		meta: {
			successToast: (data) => {
				const result = data as EncounterMutationResponse;
				if (result.encounter.encounterStatus === "CLOSED") {
					return `รับรองผลตรวจภายหลังปิดเคสของ ${result.encounter.petName} เรียบร้อยแล้ว สามารถเพิ่มบันทึกแก้ไขย้อนหลังได้หากจำเป็น`;
				}
				return `รับรองผลตรวจวินิจฉัยของ ${result.encounter.petName} เรียบร้อยแล้ว`;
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
