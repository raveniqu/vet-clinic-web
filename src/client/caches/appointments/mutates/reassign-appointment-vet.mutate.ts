import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ReassignAppointmentVetInput } from "#/shared/schemas/appointments-old.schema";
import { reassignAppointmentVetInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentsSnapshot } from "./sync-workspace-cache";

export function useReassignAppointmentVetMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: ReassignAppointmentVetInput) =>
			reassignAppointmentVetInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as Awaited<
					ReturnType<typeof reassignAppointmentVetInStore>
				>;
				return `โอนสัตวแพทย์สำหรับนัด ${result.appointment.appointmentNumber} แล้ว`;
			},
		},
		onSuccess: async (result) => {
			await applyAppointmentsSnapshot(queryClient, result.snapshot);
		},
	});
}
