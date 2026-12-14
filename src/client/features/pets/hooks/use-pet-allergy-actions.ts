import { useCallback } from "react";
import { toast } from "#/client/shared/shadcn/components/ui/toast";

export function usePetAllergyActions() {
	const onOpenMedicalRecord = useCallback(() => {
		toast.add({
			title: "รอเชื่อมต่อโมดูลเวชระเบียน",
			description:
				"การบันทึก ยืนยัน (CONFIRMED) หรือเปลี่ยนแปลงสถานะประวัติแพ้ยาและโรคเรื้อรังจะพาไปที่หน้าเวชระเบียน (Domain 03) เมื่อพร้อมใช้งาน",
			type: "info",
		});
	}, []);

	const onOpenEncounterRecord = useCallback((encounterCode: string) => {
		toast.add({
			title: `รอเปิดเวชระเบียน ${encounterCode}`,
			description:
				"ลิงก์เชื่อมต่อไปยังรายการตรวจรักษา (Clinical Encounter) กำลังอยู่ในระหว่างพัฒนา",
			type: "info",
		});
	}, []);

	return {
		onOpenMedicalRecord,
		onOpenEncounterRecord,
	};
}
