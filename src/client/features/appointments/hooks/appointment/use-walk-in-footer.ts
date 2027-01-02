import { useAppointmentOverlayContext } from "#/client/features/appointments/contexts/appointment/appointment-overlay.context";
import { useWalkInCaseContext } from "#/client/features/appointments/contexts/appointment/walk-in-case.context";
import { useAppointmentActions } from "./use-appointments";
import { WALK_IN_INTAKE_FORM_ID } from "./use-walk-in-intake-form";

export function useWalkInFooter() {
	const { closeWalkInSheet } = useAppointmentOverlayContext();
	const { lockReason, canSubmitIntake } = useWalkInCaseContext();
	const { isCreatingWalkIn } = useAppointmentActions();

	const lockHint =
		lockReason === "NO_PET"
			? "กรุณาเลือกสัตว์เลี้ยงก่อนเปิดเคส Walk-in"
			: lockReason === "UNAVAILABLE"
				? "สัตว์เลี้ยงสถานะไม่พร้อมเปิดเคส"
				: lockReason === "IN_SERVICE"
					? "สัตว์เลี้ยงตัวนี้กำลังเข้าตรวจอยู่ในวันนี้แล้ว"
					: lockReason === "HAS_APPOINTMENT"
						? "มีนัดหมายวันนี้ กรุณากดส่งเข้าตรวจจากนัดหมายเดิมแทน"
						: null;

	return {
		formId: WALK_IN_INTAKE_FORM_ID,
		closeWalkInSheet,
		canSubmitIntake,
		isCreatingWalkIn,
		lockHint,
	};
}
