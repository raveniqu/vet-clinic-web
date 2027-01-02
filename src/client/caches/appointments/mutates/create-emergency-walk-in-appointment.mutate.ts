import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createEmergencyWalkInCaseInStore } from "#/client/caches/encounters/mocks/encounters.mock-store";
import type { CreateEmergencyWalkInAppointmentInput } from "#/shared/schemas/appointments/appointment-inputs.schema";
import type { AppointmentMutationResponse } from "#/shared/schemas/appointments/appointment-responses.schema";
import type { EncounterListItemDto } from "#/shared/schemas/encounters/encounter-responses.schema";
import { applyAppointmentBoardSnapshot } from "./sync-appointment-board-cache";

type EmergencyWalkInCaseResult = AppointmentMutationResponse & {
	encounter: EncounterListItemDto;
};

export function useCreateEmergencyWalkInAppointmentMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: CreateEmergencyWalkInAppointmentInput) =>
			createEmergencyWalkInCaseInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as EmergencyWalkInCaseResult;
				return `เปิดเคสฉุกเฉินด่วน ${result.appointment.petName} แล้ว (${result.encounter.encounterNumber})`;
			},
		},
		onSuccess: async (result) => {
			await applyAppointmentBoardSnapshot(queryClient, result.board, {
				syncEncounters: true,
			});
		},
	});
}
