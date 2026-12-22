import { useEncounterSafetyReadOnlyBanner } from "#/client/features/encounters/hooks/use-encounter-safety-read-only-banner";
import { AppAlert } from "#/client/shared/components/app-alert";

export function EncounterSafetyReadOnlyBanner() {
	const { statusKind, petName, encounterNumber, canReportAdverseReactionNow } =
		useEncounterSafetyReadOnlyBanner();

	if (statusKind === "DECEASED") {
		return (
			<AppAlert
				alertType="warning"
				title="สัตว์เลี้ยงอยู่ในสถานะเสียชีวิต"
				description={`ปิดการเพิ่มประวัติความปลอดภัย แผนวัคซีน และการให้วัคซีนใหม่สำหรับ ${petName} แล้ว สามารถตรวจสอบประวัติย้อนหลังได้ตามปกติ`}
			/>
		);
	}

	if (statusKind === "CANCELLED") {
		return (
			<AppAlert
				alertType="warning"
				title={`เคส ${encounterNumber} ถูกยกเลิกแล้ว`}
				description="โหมดอ่านอย่างเดียว ไม่สามารถบันทึกหรือแก้ไขรายการความปลอดภัยและสมุดวัคซีนในเคสนี้ได้"
			/>
		);
	}

	if (statusKind === "CLOSED") {
		return (
			<AppAlert
				alertType="info"
				title={`เวชระเบียน ${encounterNumber} ปิดเคสแล้ว`}
				description={
					canReportAdverseReactionNow
						? "ปิดการแก้ไขข้อมูลพื้นฐานและแผนวัคซีนโดยตรงแล้ว แต่ยังสามารถกดรายงานอาการไม่พึงประสงค์หลังฉีดวัคซีนได้ (ระบบจะสร้างบันทึกแก้ไขเพิ่มเติมให้อัตโนมัติ)"
						: "ปิดการแก้ไขข้อมูลพื้นฐานและแผนวัคซีนแล้ว อยู่ในโหมดอ่านอย่างเดียว"
				}
			/>
		);
	}

	return null;
}
