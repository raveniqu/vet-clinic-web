import { UserRoundPlus, UserRoundX } from "lucide-react";
import { AppDetailsNotFoundCard } from "#/client/shared/components/app-details-not-found";

export function OwnerDetailsNotFoundCard() {
	return (
		<AppDetailsNotFoundCard
			icon={UserRoundX}
			cardTitle="สถานะข้อมูลเจ้าของสัตว์เลี้ยง"
			emptyTitle="ไม่พบข้อมูลเจ้าของสัตว์เลี้ยงรายนี้ในระบบ"
			emptyDescription="รายการนี้อาจถูกลบออกจากระบบแล้ว หรือรหัสเจ้าของในลิงก์ไม่ถูกต้อง กรุณากลับไปเลือกจากหน้ารายชื่อเจ้าของ หรือลงทะเบียนเจ้าของใหม่"
			listTo="/owners"
			backLabel="กลับไปหน้ารายชื่อเจ้าของ"
			createIcon={UserRoundPlus}
			createLabel="เพิ่มเจ้าของใหม่"
		/>
	);
}
