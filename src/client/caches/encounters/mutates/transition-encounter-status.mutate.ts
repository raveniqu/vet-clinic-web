import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { TransitionEncounterStatusInput } from "#/shared/schemas/encounters/encounter-inputs.schema";
import type { EncounterMutationResponse } from "#/shared/schemas/encounters/encounter-responses.schema";
import { transitionEncounterStatusInStore } from "../mocks/encounters.mock-store";
import { syncEncountersCache } from "./sync-encounters-cache";

export function useTransitionEncounterStatusMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: TransitionEncounterStatusInput) =>
			transitionEncounterStatusInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as EncounterMutationResponse;
				const { encounterNumber, encounterStatus } = result.encounter;
				if (encounterStatus === "WAITING_RESULTS") {
					return `พักคิวเคส ${encounterNumber} เพื่อรอผลตรวจเรียบร้อยแล้ว`;
				}
				if (encounterStatus === "READY_FOR_DISCHARGE") {
					return `ส่งเคส ${encounterNumber} คิดเงินรอรับกลับ (พักชาร์ต) เรียบร้อยแล้ว`;
				}
				return `นำเคส ${encounterNumber} กลับมาตรวจต่อเรียบร้อยแล้ว`;
			},
		},
		onSuccess: async (result) => {
			await syncEncountersCache(queryClient, {
				encounterId: result.encounter.encounterId,
			});
		},
	});
}
