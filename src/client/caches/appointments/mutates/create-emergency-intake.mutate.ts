import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CreateEmergencyQuickIntakeInput } from "#/shared/schemas/appointments-old.schema";
import { createEmergencyQuickIntakeInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentsSnapshot } from "./sync-workspace-cache";

export function useCreateEmergencyIntakeMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: CreateEmergencyQuickIntakeInput) =>
			createEmergencyQuickIntakeInStore(input),
		meta: {
			successToast: (data) => {
				const result = data as Awaited<
					ReturnType<typeof createEmergencyQuickIntakeInStore>
				>;
				return result.queueEntry.linkedEncounter
					? `รับเคสฉุกเฉิน ${result.queueEntry.queueNumber} และเปิดห้องตรวจ ${result.queueEntry.linkedEncounter.encounterNumber} ทันที`
					: `รับเคสฉุกเฉิน ${result.queueEntry.queueNumber} ลัดคิวบนสุดแล้ว`;
			},
		},
		onSuccess: async (result) => {
			await applyAppointmentsSnapshot(queryClient, result.snapshot);
		},
	});
}
