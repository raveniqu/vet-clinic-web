import { useMutation, useQueryClient } from "@tanstack/react-query";
import { resetAppointmentsMockInStore } from "../mocks/appointments.mock-store";
import { applyAppointmentBoardSnapshot } from "./sync-appointment-board-cache";

export function useResetAppointmentsMockMutation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: () => resetAppointmentsMockInStore(),
		meta: {
			successToast: "รีเซ็ตข้อมูลจำลองนัดหมายเป็นค่าเริ่มต้นแล้ว",
		},
		onSuccess: async (board) => {
			await applyAppointmentBoardSnapshot(queryClient, board);
		},
	});
}
