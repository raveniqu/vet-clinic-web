import { useCallback } from "react";
import { useQueueDetailContext } from "#/client/features/appointments/contexts/queue/queue-detail.context";

export function useQueueDetailSheet() {
	const {
		selectedEntry,
		mode,
		pendingDiscardAction,
		requestCloseSheet,
		confirmDiscardChanges,
		cancelDiscardChanges,
	} = useQueueDetailContext();

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (!nextOpen) {
				requestCloseSheet();
			}
		},
		[requestCloseSheet],
	);

	const handleDiscardDialogOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (!nextOpen) {
				cancelDiscardChanges();
			}
		},
		[cancelDiscardChanges],
	);

	const discardDialogTitle =
		pendingDiscardAction === "CLOSE_SHEET"
			? "ปิดหน้าต่างโดยไม่บันทึกการแก้ไข?"
			: "ยกเลิกการแก้ไขข้อมูลคิว?";

	const discardDialogDescription =
		"คุณมีการแก้ไขข้อมูลที่ยังไม่ได้บันทึก หากยืนยัน ข้อมูลที่แก้ไขไว้จะไม่ถูกบันทึก";

	return {
		isOpen: Boolean(selectedEntry),
		hasEntry: Boolean(selectedEntry),
		isEditMode: mode === "EDIT",
		handleOpenChange,
		isDiscardDialogOpen: pendingDiscardAction !== null,
		discardDialogTitle,
		discardDialogDescription,
		handleDiscardDialogOpenChange,
		confirmDiscardChanges,
	};
}
