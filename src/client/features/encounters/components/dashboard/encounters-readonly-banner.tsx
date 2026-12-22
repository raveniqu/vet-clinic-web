import { useEncountersScreen } from "#/client/features/encounters/hooks/use-encounters-screen";
import { AppAlert } from "#/client/shared/components/app-alert";

export function EncountersReadonlyBanner() {
	const { permissions } = useEncountersScreen();

	if (!permissions.isReadOnlyMode) {
		return null;
	}

	return (
		<AppAlert
			alertType="info"
			title="โหมดดูรายการสำหรับเจ้าหน้าที่ต้อนรับ (Read-Only)"
			description="คุณสามารถตรวจสอบสถานะเคสและพิมพ์เอกสารทางการแพทย์ให้เจ้าของสัตว์ได้ ส่วนการรับเข้าตรวจและแก้ไขบันทึกทางคลินิกสงวนสิทธิ์เฉพาะทีมสัตวแพทย์"
		/>
	);
}
