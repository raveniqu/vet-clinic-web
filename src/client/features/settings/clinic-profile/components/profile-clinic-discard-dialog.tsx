import { AppConfirmDialog } from "#/client/shared/components/app-confirm-dialog";
import { useClinicProfileDiscardDialog } from "../hooks/use-clinic-profile-discard-dialog";

export function ProfileClinicDiscardDialog() {
	const { isOpen, isSubmitting, onOpenChange, onConfirm } =
		useClinicProfileDiscardDialog();

	return (
		<AppConfirmDialog
			open={isOpen}
			onOpenChange={onOpenChange}
			title="ละทิ้งการแก้ไขที่ยังไม่บันทึก?"
			description="ข้อมูลโปรไฟล์คลินิกที่คุณแก้ไขไว้จะยังไม่ถูกบันทึกและจะกลับคืนเป็นค่าล่าสุดที่บันทึกไว้"
			confirmLabel="ละทิ้งการแก้ไข"
			cancelLabel="กลับไปแก้ไขต่อ"
			variant="destructive"
			isPending={isSubmitting}
			onConfirm={onConfirm}
		/>
	);
}
