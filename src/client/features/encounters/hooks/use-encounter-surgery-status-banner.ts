import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabSurgeryContext } from "#/client/features/encounters/contexts/encounter-tab-surgery.context";

export function useEncounterSurgeryStatusBanner() {
	const { merged } = useEncounterDetailContext();
	const { capabilities, surgeryRecords, treatmentConsents } =
		useEncounterTabSurgeryContext();

	const { encounter } = merged.detail;
	const activeSurgeries = surgeryRecords.filter(
		(item) =>
			item.surgeryStatus === "IN_PROGRESS" ||
			item.surgeryStatus === "IN_RECOVERY",
	);
	const grantedConsentsCount = treatmentConsents.filter(
		(item) => item.isGranted,
	).length;
	const hasAnyRiskAlert =
		encounter.allergyAssessmentStatus === "HAS_ALLERGIES" ||
		encounter.conditionAssessmentStatus === "HAS_CONDITIONS" ||
		Boolean(
			merged.allergyRecords?.medicalAlerts.some(
				(item) => item.isActive && item.severity !== "INFO",
			),
		);

	let variant:
		| "deceased"
		| "closed"
		| "cancelled"
		| "active-surgery"
		| "consent-warning"
		| "ready"
		| null = null;
	let title = "";
	let description = "";

	if (capabilities.isPetDeceased) {
		variant = "deceased";
		title = "สัตว์เลี้ยงเสียชีวิตแล้ว — เปิดดูประวัติย้อนหลังเท่านั้น";
		description = "ไม่สามารถสร้างใบประเมิน ใบยินยอม หรือเริ่มบันทึกการผ่าตัดใหม่ในเคสนี้ได้";
	} else if (capabilities.isCancelled) {
		variant = "cancelled";
		title = "เคสตรวจรักษานี้ถูกยกเลิกแล้ว";
		description = "ข้อมูลใบประเมิน ใบยินยอม และบันทึกการผ่าตัดแสดงในโหมดอ่านอย่างเดียว";
	} else if (capabilities.isClosed) {
		variant = "closed";
		title = "เคสนี้ลงนามปิดเรียบร้อยแล้ว (โหมดอ่านอย่างเดียว)";
		description =
			"สามารถเปิดดูประวัติใบประเมินค่ารักษา ใบยินยอม และค่าเฝ้าระวังยาสลบทั้งหมดได้";
	} else if (activeSurgeries.length > 0) {
		variant = "active-surgery";
		title = `มีหัตถการหรือการพักฟื้นค้างอยู่ ${activeSurgeries.length} รายการ (ผ่าตัดแบบไป-กลับ ไม่รับสัตว์ค้างคืน)`;
		description =
			"ผู้ช่วยสัตวแพทย์และสัตวแพทย์สามารถบันทึกค่าเฝ้าระวังยาสลบต่อเนื่องได้ และต้องจำหน่ายกลับบ้าน ส่งต่อ หรือยกเลิกให้ครบก่อนลงนามปิดเคส";
	} else if (hasAnyRiskAlert && grantedConsentsCount === 0) {
		variant = "consent-warning";
		title = "พบประวัติความเสี่ยงทางคลินิก — บังคับมีใบยินยอมลงนามก่อนทำหัตถการ";
		description =
			"เนื่องจากสัตว์เลี้ยงมีประวัติแพ้ยา โรคประจำตัว หรือคำเตือนทางการแพทย์ ระบบจะบังคับให้มีใบยินยอมที่ลงนามแล้วก่อนเริ่มผ่าตัด";
	} else if (surgeryRecords.length > 0) {
		variant = "ready";
		title = "หัตถการทั้งหมดในเคสเสร็จสิ้นแล้ว";
		description =
			"ดำเนินการจำหน่ายกลับบ้านหรือส่งต่อครบถ้วน พร้อมตรวจความเรียบร้อยและลงนามปิดเคสได้ที่แถบด้านบน";
	}

	return {
		variant,
		title,
		description,
	};
}
