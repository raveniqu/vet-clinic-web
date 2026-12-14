import { useAppointmentDetailContext } from "#/client/features/appointments/contexts/appointment/appointment-detail.context";

export function useAppointmentDetailSheet() {
	const {
		isSheetOpen,
		isEditMode,
		isDiscardDialogOpen,
		setIsDiscardDialogOpen,
		pendingDiscardAction,
		confirmDiscardEdit,
		handleSheetOpenChange,
	} = useAppointmentDetailContext();

	return {
		isOpen: isSheetOpen,
		isEditMode,
		isDiscardDialogOpen,
		setIsDiscardDialogOpen,
		discardTitle:
			pendingDiscardAction === "close-sheet"
				? "ปิดหน้าต่างโดยไม่บันทึกการแก้ไข?"
				: "ยกเลิกการแก้ไขโดยไม่บันทึก?",
		discardDescription:
			"คุณมีการแก้ไขรายละเอียดนัดหมายที่ยังไม่ได้บันทึก หากดำเนินการต่อการเปลี่ยนแปลงทั้งหมดจะถูกยกเลิก",
		confirmDiscardEdit,
		handleSheetOpenChange,
	};
}
