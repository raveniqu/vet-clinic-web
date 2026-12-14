import { UserRoundPlus } from "lucide-react";
import { useOwnerDetailsNotFound } from "#/client/features/owners/hooks/use-owner-details-not-found";
import { AppDetailsNotFoundHeader } from "#/client/shared/components/app-details-not-found";

export function OwnerDetailsNotFoundHeader() {
	const { ownerIdLabel } = useOwnerDetailsNotFound();

	return (
		<AppDetailsNotFoundHeader
			listTo="/owners"
			backLabel="กลับไปหน้ารายชื่อเจ้าของ"
			title="ไม่พบข้อมูลเจ้าของสัตว์เลี้ยง"
			idLabel={ownerIdLabel}
			entitySubtitle="ประวัติเจ้าของสัตว์เลี้ยง"
			createIcon={UserRoundPlus}
			createLabel="เพิ่มเจ้าของใหม่"
		/>
	);
}
