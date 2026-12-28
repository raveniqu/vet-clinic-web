import type { EncounterCloseReadinessDto } from "#/shared/schemas/encounters/encounter-responses.schema";

export interface CloseChecklistItem {
	readonly id: string;
	readonly label: string;
	readonly completed: boolean;
	readonly isWarning?: boolean;
	readonly note?: string;
}

export interface EncounterCloseReadinessView {
	readonly checklistItems: readonly CloseChecklistItem[];
	readonly pendingInHouseLabWarning: string | null;
	readonly pendingOutsourcedLabNotice: string | null;
	readonly activeSurgeryBlockerWarning: string | null;
}

export function buildEncounterCloseReadinessView(
	closeReadiness: EncounterCloseReadinessDto,
): EncounterCloseReadinessView {
	const checklistItems: CloseChecklistItem[] = [
		{
			id: "safety",
			label: "ประเมินประวัติแพ้ยาและโรคประจำตัวแล้ว",
			completed: closeReadiness.hasSafetyAssessment,
			isWarning: !closeReadiness.hasSafetyAssessment,
			note: closeReadiness.hasSafetyAssessment
				? undefined
				: "แนะนำให้ยืนยันหรือบันทึกในแท็บที่ 2 ก่อนปิดเคส",
		},
		{
			id: "vitals",
			label: "บันทึกสัญญาณชีพและน้ำหนัก",
			completed: closeReadiness.hasVitals,
			note: closeReadiness.hasVitals ? undefined : "ยังไม่มีรายการวัดสัญญาณชีพ",
		},
		{
			id: "soap",
			label: "บันทึกการตรวจร่างกายและแผนการรักษา",
			completed: closeReadiness.hasSoapContent,
			note: closeReadiness.hasSoapContent ? undefined : "ยังไม่ได้กรอกบันทึกตรวจ",
		},
		{
			id: "diagnosis",
			label: "ระบุการวินิจฉัยโรค",
			completed: closeReadiness.hasDiagnosis,
			note: closeReadiness.hasDiagnosis ? undefined : "ยังไม่ได้เลือกการวินิจฉัย",
		},
	];

	const pendingInHouseCount =
		closeReadiness.pendingInHouseLabCount > 0
			? closeReadiness.pendingInHouseLabCount
			: closeReadiness.pendingOutsourcedLabCount === 0
				? closeReadiness.pendingLabCount
				: 0;
	const pendingOutsourcedCount = closeReadiness.pendingOutsourcedLabCount;

	const pendingInHouseLabWarning =
		pendingInHouseCount > 0
			? `ยังมีรายการตรวจในคลินิกที่รอผลหรือรอสัตวแพทย์รับรองผลจำนวน ${pendingInHouseCount} รายการ กรุณาตรวจสอบก่อนปิดเคส`
			: null;

	const pendingOutsourcedLabNotice =
		pendingOutsourcedCount > 0
			? `มีรายการส่งแล็บภายนอกที่รอผลจำนวน ${pendingOutsourcedCount} รายการ สามารถลงนามปิดเคสและชำระเงินในวันตรวจได้ และกลับมารับรองผลในภายหลังได้โดยไม่ปลดล็อกเวชระเบียนเดิม`
			: null;

	const activeSurgeryBlockerWarning =
		closeReadiness.activeSurgeryCount > 0
			? `ยังมีรายการผ่าตัดหรือการพักฟื้นค้างอยู่จำนวน ${closeReadiness.activeSurgeryCount} รายการ ตามนโยบายไม่รับสัตว์ค้างคืน กรุณาดำเนินการจำหน่ายกลับบ้าน ส่งต่อโรงพยาบาลสัตว์ หรือยกเลิกในแท็บผ่าตัดและใบยินยอมก่อนลงนามปิดเคส`
			: null;

	return {
		checklistItems,
		pendingInHouseLabWarning,
		pendingOutsourcedLabNotice,
		activeSurgeryBlockerWarning,
	};
}
