import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CompleteEmergencyProfileInput } from "#/shared/schemas/appointments-old.schema";
import { completeEmergencyProfileInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentsSnapshot } from "./sync-workspace-cache";

export function useCompleteEmergencyProfileMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (input: CompleteEmergencyProfileInput) =>
			completeEmergencyProfileInStore(input),
		meta: {
			successToast: "บันทึกข้อมูลโปรไฟล์เจ้าของและสัตว์เลี้ยงครบถ้วนแล้ว",
		},
		onSuccess: async (snapshot) => {
			await applyAppointmentsSnapshot(queryClient, snapshot);
		},
	});
}
