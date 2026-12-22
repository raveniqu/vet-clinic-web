import { useState } from "react";
import { useEncounterDetailContext } from "../contexts/encounter-detail.context";
import { formatSafetyUnassessedReason } from "../helpers/encounter-detail-labels.helper";

export interface SafetyStripWarningItem {
	readonly id: string;
	readonly label: string;
	readonly detail: string;
	readonly tone: "negative" | "warning";
}

export function useEncounterSafetyStrip() {
	const {
		merged,
		permissions,
		currentStaff,
		isMobile,
		setActiveTab,
		confirmSafety,
		isConfirmingSafety,
	} = useEncounterDetailContext();
	const { detail, allergyRecords, vaccineBook, hasIncompleteEmergencyProfile } =
		merged;
	const { encounter } = detail;

	const [mobileExpanded, setMobileExpanded] = useState(false);

	const activeAllergies = (allergyRecords?.allergies ?? []).filter(
		(item) =>
			item.verificationStatus === "CONFIRMED" ||
			item.verificationStatus === "SUSPECTED",
	);
	const activeConditions = (allergyRecords?.chronicConditions ?? []).filter(
		(item) => item.conditionStatus !== "RESOLVED",
	);
	const medicalAlerts = allergyRecords?.medicalAlerts ?? [];
	const vaccineAlerts = vaccineBook?.safetyAlerts ?? [];

	const unassessedReason = formatSafetyUnassessedReason({
		allergyStatus: encounter.allergyAssessmentStatus,
		conditionStatus: encounter.conditionAssessmentStatus,
	});

	const warningItems: SafetyStripWarningItem[] = [];

	for (const allergy of activeAllergies) {
		warningItems.push({
			id: `allergy-${allergy.allergyId}`,
			label: `แพ้: ${allergy.allergenName}`,
			detail: allergy.reactionDescription,
			tone: "negative",
		});
	}

	for (const alert of medicalAlerts) {
		warningItems.push({
			id: `alert-${alert.alertId}`,
			label: alert.title,
			detail: alert.description,
			tone:
				alert.severity === "CRITICAL" || alert.severity === "HIGH"
					? "negative"
					: "warning",
		});
	}

	for (const condition of activeConditions) {
		warningItems.push({
			id: `cond-${condition.conditionId}`,
			label: `โรคประจำตัว: ${condition.conditionName}`,
			detail: condition.managementNotes,
			tone: condition.severity === "SEVERE" ? "negative" : "warning",
		});
	}

	for (const vAlert of vaccineAlerts) {
		warningItems.push({
			id: `vax-alert-${vAlert.alertId}`,
			label: `เฝ้าระวังวัคซีน: ${vAlert.vaccineName}`,
			detail: vAlert.reactionSummary,
			tone: vAlert.severity === "SEVERE" ? "negative" : "warning",
		});
	}

	if (unassessedReason) {
		const initialHints = [
			detail.initialAllergyHistory
				? `ข้อมูลแรกรับแพ้ยา: ${detail.initialAllergyHistory}`
				: null,
			detail.initialMedicalHistory
				? `ประวัติเดิม: ${detail.initialMedicalHistory}`
				: null,
		]
			.filter(Boolean)
			.join(" · ");

		warningItems.push({
			id: "unassessed-safety",
			label: unassessedReason,
			detail: initialHints || "กรุณาซักประวัติหรือยืนยันว่าไม่มีประวัติแพ้และโรคประจำตัว",
			tone: "warning",
		});
	}

	if (hasIncompleteEmergencyProfile) {
		warningItems.push({
			id: "emergency-minimal",
			label: "โปรไฟล์ฉุกเฉินยังไม่ครบถ้วน",
			detail: "ข้อมูลเจ้าของหรือสัตว์เลี้ยงบางส่วนยังเป็นข้อมูลแรกรับชั่วคราว",
			tone: "warning",
		});
	}

	const hasAnyNegative = warningItems.some((item) => item.tone === "negative");
	const hasWarnings = warningItems.length > 0;
	const mode: "negative" | "warning" | "clear" = hasAnyNegative
		? "negative"
		: hasWarnings
			? "warning"
			: "clear";

	const isTerminal =
		encounter.encounterStatus === "CLOSED" ||
		encounter.encounterStatus === "CANCELLED";

	const canOneClickConfirmClear =
		permissions.canConfirmSafety &&
		!isTerminal &&
		unassessedReason !== null &&
		activeAllergies.length === 0 &&
		activeConditions.length === 0;

	const confirmClearSafety = async () => {
		if (!canOneClickConfirmClear) return;
		await confirmSafety({
			encounterId: encounter.encounterId,
			confirmNoKnownAllergies:
				encounter.allergyAssessmentStatus === "UNASSESSED",
			confirmNoKnownConditions:
				encounter.conditionAssessmentStatus === "UNASSESSED",
			reviewedByStaffId: currentStaff?.staffId ?? encounter.veterinarianId,
		});
	};

	const goToSafetyTab = () => {
		setActiveTab("safety-vaccines");
	};

	return {
		mode,
		warningItems,
		primaryWarning: warningItems[0] ?? null,
		secondaryWarnings: warningItems.slice(1),
		hasSecondaryWarnings: warningItems.length > 1,
		isMobile,
		mobileExpanded,
		setMobileExpanded,
		canOneClickConfirmClear,
		confirmClearSafety,
		isConfirmingSafety,
		goToSafetyTab,
		hasIncompleteEmergencyProfile,
		canNavigateOwnerProfile: merged.canNavigateOwnerProfile,
		ownerId: encounter.ownerId,
		safetyReviewedAt: detail.safetyReviewedAt,
		safetyReviewedByName: detail.safetyReviewedByName,
	};
}
