import { useNavigate } from "@tanstack/react-router";
import { useRef } from "react";
import { useAppForm } from "#/client/shared/components/app-form";
import { useEncounterDetailContext } from "../contexts/encounter-detail.context";
import { useEncounterDetailOverlayContext } from "../contexts/encounter-detail-overlay.context";
import {
	closeEncounterFormSchema,
	INITIAL_CLOSE_ENCOUNTER_FORM_VALUES,
} from "../models/encounters-forms.model";

export interface CloseChecklistItem {
	readonly id: string;
	readonly label: string;
	readonly completed: boolean;
	readonly isWarning?: boolean;
	readonly note?: string;
}

export function useCloseEncounterSummaryDialog() {
	const navigate = useNavigate();
	const { merged, closeEncounter, isClosingEncounter } =
		useEncounterDetailContext();
	const { closeSummaryOpen, setCloseSummaryOpen } =
		useEncounterDetailOverlayContext();

	const { encounter, closeReadiness, dischargeInstructions } = merged.detail;
	const redirectToPosRef = useRef(false);

	const form = useAppForm({
		defaultValues: {
			dischargeInstructions:
				dischargeInstructions ??
				INITIAL_CLOSE_ENCOUNTER_FORM_VALUES.dischargeInstructions,
		},
		validators: {
			onSubmit: closeEncounterFormSchema,
		},
		onSubmit: async ({ value }) => {
			if (isClosingEncounter) return;
			const shouldGoPos = redirectToPosRef.current;
			await closeEncounter({
				encounterId: encounter.encounterId,
				dischargeInstructions: value.dischargeInstructions.trim() || null,
				redirectToPos: shouldGoPos,
			});
			setCloseSummaryOpen(false);
			if (shouldGoPos) {
				void navigate({ to: "/pos" });
			}
		},
	});

	const handleOpenChange = (open: boolean) => {
		if (!open && isClosingEncounter) return;
		if (open) {
			redirectToPosRef.current = false;
			form.reset({
				dischargeInstructions: dischargeInstructions ?? "",
			});
		}
		setCloseSummaryOpen(open);
	};

	const submitCloseOnly = () => {
		redirectToPosRef.current = false;
		void form.handleSubmit();
	};

	const submitCloseAndGoPos = () => {
		redirectToPosRef.current = true;
		void form.handleSubmit();
	};

	const checklistItems: CloseChecklistItem[] = [
		{
			id: "safety",
			label: "ประเมินประวัติแพ้ยาและโรคประจำตัวแล้ว",
			completed: closeReadiness.hasSafetyAssessment,
			isWarning: !closeReadiness.hasSafetyAssessment,
			note: closeReadiness.hasSafetyAssessment
				? undefined
				: "แนะนำให้ยืนยันหรือบันทึกใน Tab 2 ก่อนปิดเคส",
		},
		{
			id: "vitals",
			label: "บันทึกสัญญาณชีพ (Vitals / น้ำหนัก)",
			completed: closeReadiness.hasVitals,
			note: closeReadiness.hasVitals ? undefined : "ยังไม่มีรายการวัดสัญญาณชีพ",
		},
		{
			id: "soap",
			label: "บันทึกตรวจร่างกาย / SOAP",
			completed: closeReadiness.hasSoapContent,
			note: closeReadiness.hasSoapContent ? undefined : "ยังไม่ได้กรอกบันทึกตรวจ",
		},
		{
			id: "diagnosis",
			label: "ระบุการวินิจฉัยโรค (Diagnosis)",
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
		open: closeSummaryOpen,
		onOpenChange: handleOpenChange,
		encounter,
		form,
		checklistItems,
		pendingInHouseLabWarning,
		pendingOutsourcedLabNotice,
		activeSurgeryBlockerWarning,
		isPending: isClosingEncounter,
		submitCloseOnly,
		submitCloseAndGoPos,
	};
}
