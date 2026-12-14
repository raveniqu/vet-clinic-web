import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { RecordVaccinePlanContactInput } from "#/shared/schemas/appointments/appointment-inputs.schema";
import type { VaccinePlanMutationResponse } from "#/shared/schemas/appointments/appointment-responses.schema";
import { recordVaccinePlanContactInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentBoardSnapshot } from "./sync-appointment-board-cache";

export function useRecordVaccinePlanContactMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: RecordVaccinePlanContactInput) =>
			recordVaccinePlanContactInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as VaccinePlanMutationResponse;
				return `บันทึกผลการติดต่อแผน ${result.vaccinePlan.itemName} (${result.vaccinePlan.petName}) แล้ว`;
			},
		},
		onSuccess: async (result) => {
			await applyAppointmentBoardSnapshot(queryClient, result.board);
		},
	});
}
