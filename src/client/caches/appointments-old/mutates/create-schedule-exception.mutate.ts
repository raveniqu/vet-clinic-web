import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CreateScheduleExceptionInput } from "#/shared/schemas/appointments-old.schema";
import { createScheduleExceptionInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentsSnapshot } from "./sync-workspace-cache";

export function useCreateScheduleExceptionMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: CreateScheduleExceptionInput) =>
			createScheduleExceptionInStore(input),
		meta: {
			successToast: "บันทึกช่วงเวลาพิเศษของสัตวแพทย์แล้ว",
		},
		onSuccess: async (result) => {
			await applyAppointmentsSnapshot(queryClient, result.snapshot);
		},
	});
}
