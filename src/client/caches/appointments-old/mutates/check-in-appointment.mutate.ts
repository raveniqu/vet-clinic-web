import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CheckInAppointmentInput } from "#/shared/schemas/appointments-old.schema";
import { checkInAppointmentInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentsSnapshot } from "./sync-workspace-cache";

export function useCheckInAppointmentMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: CheckInAppointmentInput) =>
			checkInAppointmentInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as Awaited<
					ReturnType<typeof checkInAppointmentInStore>
				>;
				return result.queueEntry.linkedEncounter
					? `ออกคิว ${result.queueEntry.queueNumber} และเปิดเคส ${result.queueEntry.linkedEncounter.encounterNumber} แล้ว`
					: `เช็คอิน "${result.queueEntry.petName}" เข้าคิว ${result.queueEntry.queueNumber} แล้ว`;
			},
		},
		onSuccess: async (result) => {
			await applyAppointmentsSnapshot(queryClient, result.snapshot);
		},
	});
}
