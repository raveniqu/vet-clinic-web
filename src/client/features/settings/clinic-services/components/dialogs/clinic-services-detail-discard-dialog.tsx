import { useClinicServicesDetailDiscardDialog } from "#/client/features/settings/clinic-services/hooks/use-clinic-services-detail-discard-dialog";
import { AppConfirmDialog } from "#/client/shared/components/app-confirm-dialog";

export function ClinicServicesDetailDiscardDialog() {
	const { isOpen, isPending, onOpenChange, onConfirm } =
		useClinicServicesDetailDiscardDialog();

	return (
		<AppConfirmDialog
			open={isOpen}
			onOpenChange={onOpenChange}
			variant="destructive"
			title="ยกเลิกการแก้ไขข้อมูลหรือไม่?"
			description="มีการแก้ไขข้อมูลบริการหรือหมวดหมู่ที่ยังไม่ได้บันทึก หากออกตอนนี้การเปลี่ยนแปลงจะถูกยกเลิก"
			cancelLabel="กลับไปแก้ไขต่อ"
			confirmLabel="ทิ้งการแก้ไข"
			isPending={isPending}
			onConfirm={onConfirm}
		/>
	);
}
