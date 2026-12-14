import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CancelScheduleExceptionInput } from "#/shared/schemas/appointments-old.schema";
import { cancelScheduleExceptionInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentsSnapshot } from "./sync-workspace-cache";

export function useCancelScheduleExceptionMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: CancelScheduleExceptionInput) =>
			cancelScheduleExceptionInStore(input),
		meta: {
			successToast: "ยกเลิกช่วงเวลาพิเศษแล้ว",
		},
		onSuccess: async (snapshot) => {
			await applyAppointmentsSnapshot(queryClient, snapshot);
		},
	});
}
