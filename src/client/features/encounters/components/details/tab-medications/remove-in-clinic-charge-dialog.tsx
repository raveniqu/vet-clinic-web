import { useRemoveInClinicChargeDialog } from "#/client/features/encounters/hooks/use-remove-in-clinic-charge-dialog";
import { AppConfirmDialog } from "#/client/shared/components/app-confirm-dialog";

export function RemoveInClinicChargeDialog() {
	const {
		open,
		removeTarget,
		isPending,
		submitError,
		onOpenChange,
		handleConfirmRemove,
	} = useRemoveInClinicChargeDialog();

	const title =
		removeTarget?.kind === "SERVICE_CHARGE"
			? "ยืนยันลบรายการค่าบริการในห้องตรวจ"
			: "ยืนยันลบรายการยาหรือเวชภัณฑ์ที่ใช้ในห้องตรวจ";

	const targetName =
		removeTarget?.kind === "SERVICE_CHARGE"
			? removeTarget.charge.serviceNameSnapshot
			: (removeTarget?.medication.productNameSnapshot ?? "");

	const baseDescription =
		removeTarget?.kind === "SERVICE_CHARGE"
			? `ต้องการลบค่าบริการ "${targetName}" ออกจากเคสนี้ใช่หรือไม่`
			: `ต้องการลบรายการ "${targetName}" ที่บันทึกไว้ในห้องตรวจออกใช่หรือไม่`;

	const description = submitError
		? `${baseDescription} (${submitError})`
		: baseDescription;

	return (
		<AppConfirmDialog
			open={open}
			onOpenChange={onOpenChange}
			title={title}
			description={description}
			confirmLabel="ยืนยันลบรายการ"
			cancelLabel="ย้อนกลับ"
			isPending={isPending}
			variant="destructive"
			onConfirm={handleConfirmRemove}
		/>
	);
}
