import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CancelScheduleExceptionInput } from "#/shared/schemas/appointments/appointment-inputs.schema";
import { cancelScheduleExceptionInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentBoardSnapshot } from "./sync-appointment-board-cache";

export function useCancelScheduleExceptionMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: CancelScheduleExceptionInput) =>
			cancelScheduleExceptionInStore(input),
		meta: {
			successToast: "ยกเลิกช่วงเวลาพิเศษของสัตวแพทย์แล้ว",
		},
		onSuccess: async (result) => {
			await applyAppointmentBoardSnapshot(queryClient, result.board);
		},
	});
}
