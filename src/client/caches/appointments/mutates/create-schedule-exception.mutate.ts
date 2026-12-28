import { useMutation, useQueryClient } from "@tanstack/react-query";
import { coreKeys } from "#/client/caches/core/keys";
import type { CreateScheduleExceptionInput } from "#/shared/schemas/appointments/appointment-inputs.schema";
import type { ClinicBusinessHourDto } from "#/shared/schemas/core/core-responses.schema";
import { createScheduleExceptionInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentBoardSnapshot } from "./sync-appointment-board-cache";

export function useCreateScheduleExceptionMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: CreateScheduleExceptionInput) => {
			const businessHours = queryClient.getQueryData<
				readonly ClinicBusinessHourDto[]
			>(coreKeys.clinicBusinessHours());
			return createScheduleExceptionInStore(input, businessHours);
		},
		meta: {
			successToast: "บันทึกช่วงเวลาพิเศษของสัตวแพทย์แล้ว",
		},
		onSuccess: async (result) => {
			await applyAppointmentBoardSnapshot(queryClient, result.board);
		},
	});
}
