import { useMemo } from "react";
import type { EncounterDetailTabDto } from "#/shared/schemas/encounters/encounter-enums.schema";
import { useEncounterDetailContext } from "../contexts/encounter-detail.context";

export interface EncounterOrderSummaryRow {
	readonly tabId: EncounterDetailTabDto;
	readonly label: string;
	readonly badgeText: string;
	readonly tone: "success" | "negative" | "warning" | "info" | "ghost";
}

export function useEncounterOrdersSummaryCard() {
	const { merged, setActiveTab } = useEncounterDetailContext();
	const { tabCounts, diagnosticOrders, surgeryRecords, treatmentConsents } =
		merged.detail;

	const summaryRows = useMemo<readonly EncounterOrderSummaryRow[]>(() => {
		const safetyCount = tabCounts.safetyRiskCount + tabCounts.dueVaccineCount;
		const diagnosticsCritical = tabCounts.criticalDiagnosticCount;
		const diagnosticsTotal = tabCounts.pendingDiagnosticCount;
		const activeDiagnosticOrdersCount = diagnosticOrders.filter(
			(order) => order.orderStatus !== "CANCELLED",
		).length;
		const documentsTotal =
			tabCounts.followUpCount +
			tabCounts.documentCount +
			tabCounts.amendmentCount;

		const activeSurgeryCount = tabCounts.activeSurgeryCount;
		const completedSurgeryCount = surgeryRecords.filter(
			(item) =>
				item.surgeryStatus === "DISCHARGED_HOME" ||
				item.surgeryStatus === "REFERRED",
		).length;
		const grantedConsentCount = treatmentConsents.filter(
			(item) => item.isGranted,
		).length;

		return [
			{
				tabId: "safety-vaccines",
				label: "ความปลอดภัย แพ้ยา และวัคซีน",
				badgeText: safetyCount > 0 ? `${safetyCount} รายการ` : "พร้อมตรวจสอบ",
				tone:
					tabCounts.safetyRiskCount > 0
						? "negative"
						: tabCounts.dueVaccineCount > 0
							? "warning"
							: "ghost",
			},
			{
				tabId: "medications",
				label: "ยาและเวชภัณฑ์ในเคส",
				badgeText:
					tabCounts.activeMedicationCount > 0
						? `${tabCounts.activeMedicationCount} รายการ`
						: "ยังไม่มี",
				tone: tabCounts.activeMedicationCount > 0 ? "info" : "ghost",
			},
			{
				tabId: "diagnostics",
				label: "ตรวจแล็บและภาพวินิจฉัย",
				badgeText:
					diagnosticsCritical > 0
						? `ค่าวิกฤต ${diagnosticsCritical} · รอผล ${diagnosticsTotal}`
						: diagnosticsTotal > 0
							? `รอผล ${diagnosticsTotal} / ${activeDiagnosticOrdersCount} รายการ`
							: activeDiagnosticOrdersCount > 0
								? `รับรองครบ ${activeDiagnosticOrdersCount} รายการ`
								: "ไม่มีคำสั่งตรวจ",
				tone:
					diagnosticsCritical > 0
						? "negative"
						: diagnosticsTotal > 0
							? "warning"
							: "ghost",
			},
			{
				tabId: "surgery",
				label: "ผ่าตัดและใบยินยอม",
				badgeText:
					activeSurgeryCount > 0
						? `ดำเนินการอยู่ ${activeSurgeryCount} รายการ`
						: completedSurgeryCount > 0
							? `เสร็จสิ้น ${completedSurgeryCount} รายการ`
							: grantedConsentCount > 0
								? `ใบยินยอม ${grantedConsentCount} ฉบับ`
								: "ยังไม่มี",
				tone:
					activeSurgeryCount > 0
						? "warning"
						: completedSurgeryCount > 0
							? "success"
							: grantedConsentCount > 0
								? "info"
								: "ghost",
			},
			{
				tabId: "documents-amendments",
				label: "เอกสารและการแก้ไขบันทึก",
				badgeText: documentsTotal > 0 ? `${documentsTotal} รายการ` : "ยังไม่มี",
				tone: documentsTotal > 0 ? "ghost" : "ghost",
			},
		];
	}, [
		diagnosticOrders,
		surgeryRecords,
		treatmentConsents,
		tabCounts.activeMedicationCount,
		tabCounts.activeSurgeryCount,
		tabCounts.amendmentCount,
		tabCounts.criticalDiagnosticCount,
		tabCounts.followUpCount,
		tabCounts.documentCount,
		tabCounts.dueVaccineCount,
		tabCounts.pendingDiagnosticCount,
		tabCounts.safetyRiskCount,
	]);

	return {
		summaryRows,
		jumpToTab: setActiveTab,
	};
}
