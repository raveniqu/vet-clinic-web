import { AppConfirmDialog } from "#/client/shared/components/app-confirm-dialog";
import { useBusinessClosuresCancelDialog } from "../hooks/use-business-closures-cancel-dialog";

export function BusinessClosuresCancelDialog() {
	const { isOpen, closureName, isPending, onOpenChange, onConfirm } =
		useBusinessClosuresCancelDialog();

	return (
		<AppConfirmDialog
			open={isOpen}
			onOpenChange={onOpenChange}
			variant="destructive"
			title="ยืนยันการยกเลิกวันหยุดหรือไม่?"
			description={`รายการวันหยุด "${closureName}" จะถูกเปลี่ยนสถานะเป็น "ยกเลิกแล้ว" (CANCELLED) และเปิดรับนัดหมายตามเวลาทำการปกติของวันนั้นอีกครั้ง`}
			cancelLabel="เก็บไว้"
			confirmLabel="ยืนยันยกเลิกวันหยุด"
			isPending={isPending}
			onConfirm={onConfirm}
		/>
	);
}
