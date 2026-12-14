import { PawPrint, Plus } from "lucide-react";
import { AppDetailsNotFoundCard } from "#/client/shared/components/app-details-not-found";

export function PetDetailsNotFoundCard() {
	return (
		<AppDetailsNotFoundCard
			icon={PawPrint}
			cardTitle="สถานะข้อมูลสัตว์เลี้ยง"
			emptyTitle="ไม่พบข้อมูลสัตว์เลี้ยงรายนี้ในระบบ"
			emptyDescription="รายการนี้อาจถูกลบออกจากระบบแล้ว หรือรหัสสัตว์เลี้ยงในลิงก์ไม่ถูกต้อง กรุณากลับไปเลือกจากหน้าทะเบียนสัตว์เลี้ยง หรือลงทะเบียนสัตว์เลี้ยงตัวใหม่"
			listTo="/pets"
			backLabel="กลับไปหน้าทะเบียนสัตว์เลี้ยง"
			createIcon={Plus}
			createLabel="ลงทะเบียนสัตว์ใหม่"
			useTranslucentButtons
		/>
	);
}
