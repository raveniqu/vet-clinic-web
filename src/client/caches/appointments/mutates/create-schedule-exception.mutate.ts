import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CreateScheduleExceptionInput } from "#/shared/schemas/appointments/appointment-inputs.schema";
import { createScheduleExceptionInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentBoardSnapshot } from "./sync-appointment-board-cache";

export function useCreateScheduleExceptionMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: CreateScheduleExceptionInput) =>
			createScheduleExceptionInStore(input),
		meta: {
			successToast: "บันทึกช่วงเวลาพิเศษของสัตวแพทย์แล้ว",
		},
		onSuccess: async (result) => {
			await applyAppointmentBoardSnapshot(queryClient, result.board);
		},
	});
}
