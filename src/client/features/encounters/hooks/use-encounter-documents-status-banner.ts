import { useMemo } from "react";
import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabDocumentsContext } from "#/client/features/encounters/contexts/encounter-tab-documents.context";

export function useEncounterDocumentsStatusBanner() {
	const { merged } = useEncounterDetailContext();
	const { capabilities, followUps, medicalDocuments, amendments } =
		useEncounterTabDocumentsContext();
	const { encounter } = merged.detail;

	const banner = useMemo(() => {
		const pendingFollowUpCount = followUps.filter(
			(item) => item.status === "PENDING",
		).length;
		const scheduledFollowUpCount = followUps.filter(
			(item) => item.status === "SCHEDULED",
		).length;

		if (capabilities.isCancelled) {
			return {
				variant: "negative" as const,
				title: "เคสตรวจรักษานี้ถูกยกเลิกแล้ว",
				description: `เหตุผลที่ยกเลิก: ${encounter.cancellationReason ?? "ไม่ระบุ"} — ปิดการสร้างรายการติดตามผล เอกสาร หรือบันทึกแก้ไขเพิ่มเติมใหม่`,
			};
		}

		if (capabilities.isPetDeceased) {
			return {
				variant: "negative" as const,
				title: "สัตว์เลี้ยงมีสถานะเสียชีวิตแล้ว",
				description:
					"ระบบปิดการสร้างรายการติดตามผลและนัดหมายใหม่เพื่อป้องกันการติดต่อซ้ำโดยไม่ตั้งใจ ทั้งนี้ยังสามารถออกและสั่งพิมพ์เอกสารสรุปประวัติการรักษาให้เจ้าของได้",
			};
		}

		if (capabilities.isClosed && pendingFollowUpCount > 0) {
			return {
				variant: "info" as const,
				title: `เคสปิดแล้ว — มีรายการติดตามผลรอนัดหมาย ${pendingFollowUpCount} รายการ`,
				description:
					"บันทึกแก้ไขเพิ่มเติมเวชระเบียนย้อนหลังเปิดให้ใช้งานแล้วด้านล่าง และยังสามารถส่งรายการติดตามผลที่ค้างอยู่ไปลงวัน-เวลานัดในตารางนัดหมายได้ตามปกติ",
			};
		}

		if (capabilities.isClosed) {
			return {
				variant: "info" as const,
				title: `เคสลงนามปิดแล้ว — เปิดสิทธิ์บันทึกแก้ไขเพิ่มเติมถาวร${amendments.length > 0 ? ` (${amendments.length} รายการ)` : ""}`,
				description:
					"เวชระเบียนเดิมถูกล็อกแล้ว หากได้รับผลตรวจภายหลังหรือต้องการเพิ่มเติมคำแนะนำ สามารถบันทึกแก้ไขต่อท้ายแบบไม่แก้ทับข้อมูลเดิมได้",
			};
		}

		if (pendingFollowUpCount > 0) {
			return {
				variant: "warning" as const,
				title: `มีรายการติดตามผลรอนัดหมาย ${pendingFollowUpCount} รายการ`,
				description:
					"กดปุ่มลงวัน-เวลานัดในตารางนัดเพื่อส่งต่อข้อมูลผู้ป่วยไปจองเวลานัดจริง หรือบันทึกผลการติดตามได้ทันทีจากแท็บนี้",
			};
		}

		if (scheduledFollowUpCount > 0 || medicalDocuments.length > 0) {
			return {
				variant: "success" as const,
				title: "ข้อมูลติดตามผลและเอกสารพร้อมใช้งาน",
				description: `มีนัดติดตามผลลงตารางนัดแล้ว ${scheduledFollowUpCount} รายการ และเอกสารทางการแพทย์ที่ออกแล้ว ${medicalDocuments.length} ฉบับ`,
			};
		}

		return null;
	}, [
		amendments.length,
		capabilities.isCancelled,
		capabilities.isClosed,
		capabilities.isPetDeceased,
		encounter.cancellationReason,
		followUps,
		medicalDocuments.length,
	]);

	return banner;
}
