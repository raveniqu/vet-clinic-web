import { useQueueOverlayContext } from "#/client/features/appointments/contexts/queue/queue-overlay.context";
import { useWalkInCaseContext } from "#/client/features/appointments/contexts/queue/walk-in-case.context";
import { useQueueActions } from "./use-queues";
import { WALK_IN_INTAKE_FORM_ID } from "./use-walk-in-intake-form";

export function useWalkInFooter() {
	const { closeWalkInSheet } = useQueueOverlayContext();
	const { lockReason, canSubmitIntake } = useWalkInCaseContext();
	const { isCreatingWalkIn } = useQueueActions();

	const lockHint =
		lockReason === "NO_PET"
			? "กรุณาเลือกสัตว์เลี้ยงก่อนออกบัตรคิว"
			: lockReason === "UNAVAILABLE"
				? "สัตว์เลี้ยงสถานะไม่พร้อมเปิดคิว"
				: lockReason === "IN_QUEUE"
					? "สัตว์เลี้ยงตัวนี้มีคิวรอตรวจอยู่แล้ว"
					: lockReason === "HAS_APPOINTMENT"
						? "มีนัดหมายวันนี้ กดเช็คอินจากนัดหมายด้านบนแทน"
						: null;

	return {
		formId: WALK_IN_INTAKE_FORM_ID,
		closeWalkInSheet,
		canSubmitIntake,
		isCreatingWalkIn,
		lockHint,
	};
}
