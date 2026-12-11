import { useCallback } from "react";
import { useQueueDetailContext } from "#/client/features/appointments/contexts/queue/queue-detail.context";

export function useQueueDetailSheet() {
	const {
		entry,
		mode,
		isTerminalStatus,
		pendingDiscardAction,
		requestCloseSheet,
		confirmDiscardChanges,
		cancelDiscardDialog,
	} = useQueueDetailContext();

	const handleOpenChange = useCallback(
		(open: boolean) => {
			if (!open) {
				requestCloseSheet();
			}
		},
		[requestCloseSheet],
	);

	const discardDialogTitle =
		pendingDiscardAction === "CLOSE_SHEET"
			? "ละทิ้งการแก้ไขและปิดหน้าต่าง?"
			: "ละทิ้งการแก้ไขที่ยังไม่บันทึก?";

	const discardDialogDescription =
		"คุณมีการปรับแก้ไขข้อมูลคิวนี้ค้างไว้ หากดำเนินการต่อ ข้อมูลที่แก้ไขไว้จะไม่ถูกบันทึก";

	return {
		isOpen: entry !== null,
		hasEntry: entry !== null,
		isEditMode: mode === "EDIT" && !isTerminalStatus,
		handleOpenChange,
		isDiscardDialogOpen: pendingDiscardAction !== null,
		discardDialogTitle,
		discardDialogDescription,
		handleDiscardDialogOpenChange: (open: boolean) => {
			if (!open) cancelDiscardDialog();
		},
		confirmDiscardChanges,
	};
}
