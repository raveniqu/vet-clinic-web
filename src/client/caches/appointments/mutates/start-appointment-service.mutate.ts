import { useMutation, useQueryClient } from "@tanstack/react-query";
import { startEncounterFromAppointmentInStore } from "#/client/caches/encounters/mocks/encounters.mock-store";
import type { StartAppointmentServiceInput } from "#/shared/schemas/appointments/appointment-inputs.schema";
import type { AppointmentMutationResponse } from "#/shared/schemas/appointments/appointment-responses.schema";
import type { EncounterListItemDto } from "#/shared/schemas/encounters/encounter-responses.schema";
import { applyAppointmentBoardSnapshot } from "./sync-appointment-board-cache";

type StartAppointmentServiceResult = AppointmentMutationResponse & {
	encounter: EncounterListItemDto;
};

export function useStartAppointmentServiceMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: StartAppointmentServiceInput) =>
			startEncounterFromAppointmentInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as StartAppointmentServiceResult;
				return `ส่ง ${result.appointment.petName} เข้าตรวจแล้ว (${result.encounter.encounterNumber})`;
			},
		},
		onSuccess: async (result) => {
			await applyAppointmentBoardSnapshot(queryClient, result.board, {
				syncEncounters: true,
			});
		},
	});
}
