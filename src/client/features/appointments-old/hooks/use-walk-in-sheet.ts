import { useCallback, useMemo } from "react";
import { useWalkInContext } from "#/client/features/appointments-old/contexts/walk-in.context";

export function useWalkInSheet() {
	const {
		isOpen,
		pendingDiscardTarget,
		cancelDiscardDialog,
		confirmDiscardChanges,
		requestCloseSheet,
	} = useWalkInContext();

	const handleOpenChange = useCallback(
		(nextOpen: boolean) => {
			if (!nextOpen) {
				requestCloseSheet();
			}
		},
		[requestCloseSheet],
	);

	const handleDiscardDialogOpenChange = useCallback(
		(open: boolean) => {
			if (!open) {
				cancelDiscardDialog();
			}
		},
		[cancelDiscardDialog],
	);

	const discardDialogMeta = useMemo(() => {
		if (pendingDiscardTarget === "CLOSE_CLIENT_MODAL") {
			return {
				title: "ละทิ้งข้อมูลลูกค้าใหม่ที่กรอกไว้?",
				description: "ข้อมูลเจ้าของหรือสัตว์เลี้ยงที่กรอกไว้ในหน้าต่างนี้จะไม่ถูกบันทึก",
				confirmLabel: "ละทิ้งและปิดหน้าต่าง",
				cancelLabel: "กรอกต่อ",
			};
		}
		return {
			title: "ละทิ้งการเปิดคิว Walk-in?",
			description:
				"คุณได้เลือกสัตว์เลี้ยงหรือกรอกข้อมูลค้างไว้ หากปิดหน้าต่างนี้การเปิดคิวจะถูกยกเลิก",
			confirmLabel: "ละทิ้งและปิดหน้าต่าง",
			cancelLabel: "ดำเนินการต่อ",
		};
	}, [pendingDiscardTarget]);

	return {
		isOpen,
		handleOpenChange,
		isDiscardDialogOpen: pendingDiscardTarget !== null,
		discardDialogMeta,
		handleDiscardDialogOpenChange,
		confirmDiscardChanges,
	};
}
