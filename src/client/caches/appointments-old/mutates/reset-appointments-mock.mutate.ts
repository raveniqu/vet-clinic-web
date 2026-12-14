import { useMutation, useQueryClient } from "@tanstack/react-query";
import { resetAppointmentsMockStore } from "../mocks/appointments.mock-store";
import { applyAppointmentsSnapshot } from "./sync-workspace-cache";

export function useResetAppointmentsMockMutation() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: () => resetAppointmentsMockStore(),
		meta: {
			successToast: "รีเซ็ตข้อมูลจำลองนัดหมายและคิวเรียบร้อยแล้ว",
		},
		onSuccess: async (snapshot) => {
			await applyAppointmentsSnapshot(queryClient, snapshot);
		},
	});
}
