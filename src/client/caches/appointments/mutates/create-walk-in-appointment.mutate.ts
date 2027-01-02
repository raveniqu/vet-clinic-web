import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createWalkInCaseInStore } from "#/client/caches/encounters/mocks/encounters.mock-store";
import type { CreateWalkInAppointmentInput } from "#/shared/schemas/appointments/appointment-inputs.schema";
import type { AppointmentMutationResponse } from "#/shared/schemas/appointments/appointment-responses.schema";
import type { EncounterListItemDto } from "#/shared/schemas/encounters/encounter-responses.schema";
import { applyAppointmentBoardSnapshot } from "./sync-appointment-board-cache";

type WalkInCaseResult = AppointmentMutationResponse & {
	encounter: EncounterListItemDto;
};

export function useCreateWalkInAppointmentMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: CreateWalkInAppointmentInput) =>
			createWalkInCaseInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as WalkInCaseResult;
				return `เปิดเคส Walk-in ${result.appointment.petName} แล้ว (${result.encounter.encounterNumber})`;
			},
		},
		onSuccess: async (result) => {
			await applyAppointmentBoardSnapshot(queryClient, result.board, {
				syncEncounters: true,
			});
		},
	});
}
