import { useState } from "react";
import {
	partitionAllergies,
	partitionChronicConditions,
	partitionMedicalAlerts,
	sortVaccineSafetyAlerts,
} from "#/client/shared/helpers/clinical-safety-display.helper";
import { useEncounterDetailContext } from "../contexts/encounter-detail.context";
import { formatSafetyUnassessedReason } from "../helpers/encounter-detail-labels.helper";

export interface SafetyStripWarningItem {
	readonly id: string;
	readonly label: string;
	readonly detail: string;
	readonly tone: "negative" | "warning";
	readonly priority: number;
}

const SAFETY_STRIP_VISIBLE_LIMIT = 2;

export function useEncounterSafetyStrip() {
	const {
		merged,
		permissions,
		currentStaff,
		activeTab,
		activeSafetySection,
		setActiveTab,
		confirmSafety,
		isConfirmingSafety,
	} = useEncounterDetailContext();
	const { detail, allergyRecords, vaccineBook, hasIncompleteEmergencyProfile } =
		merged;
	const { encounter } = detail;

	const [expanded, setExpanded] = useState(false);

	const { activeAllergies } = partitionAllergies(
		allergyRecords?.allergies ?? [],
	);
	const { activeConditions } = partitionChronicConditions(
		allergyRecords?.chronicConditions ?? [],
	);
	const { activeAlerts } = partitionMedicalAlerts(
		allergyRecords?.medicalAlerts ?? [],
	);
	const vaccineAlerts = sortVaccineSafetyAlerts(
		vaccineBook?.safetyAlerts ?? [],
	);

	const unassessedReason = formatSafetyUnassessedReason({
		allergyStatus: encounter.allergyAssessmentStatus,
		conditionStatus: encounter.conditionAssessmentStatus,
	});

	const warningItems: SafetyStripWarningItem[] = [];

	for (const alert of activeAlerts) {
		if (alert.severity === "INFO") {
			continue;
		}
		const priority =
			alert.severity === "CRITICAL" ? 0 : alert.severity === "HIGH" ? 3 : 6;
		warningItems.push({
			id: `alert-${alert.alertId}`,
			label: alert.title,
			detail: alert.description,
			tone: alert.severity === "WARNING" ? "warning" : "negative",
			priority,
		});
	}

	for (const allergy of activeAllergies) {
		const isLifeThreateningOrSevere =
			allergy.severity === "LIFE_THREATENING" || allergy.severity === "SEVERE";
		const priority = isLifeThreateningOrSevere
			? 1
			: allergy.verificationStatus === "CONFIRMED"
				? 4
				: 5;
		warningItems.push({
			id: `allergy-${allergy.allergyId}`,
			label: `แพ้: ${allergy.allergenName}`,
			detail: allergy.reactionDescription,
			tone: "negative",
			priority,
		});
	}

	for (const condition of activeConditions) {
		const isSevere = condition.severity === "SEVERE";
		warningItems.push({
			id: `cond-${condition.conditionId}`,
			label: `โรคประจำตัว: ${condition.conditionName}`,
			detail: condition.managementNotes,
			tone: isSevere ? "negative" : "warning",
			priority: isSevere ? 2 : 8,
		});
	}

	for (const vAlert of vaccineAlerts) {
		const isSevere = vAlert.severity === "SEVERE";
		warningItems.push({
			id: `vax-alert-${vAlert.alertId}`,
			label: `เฝ้าระวังวัคซีน: ${vAlert.vaccineName}`,
			detail: vAlert.reactionSummary,
			tone: isSevere ? "negative" : "warning",
			priority: isSevere ? 2 : 7,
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
			priority: 9,
		});
	}

	if (hasIncompleteEmergencyProfile) {
		warningItems.push({
			id: "emergency-minimal",
			label: "โปรไฟล์ฉุกเฉินยังไม่ครบถ้วน",
			detail: "ข้อมูลเจ้าของหรือสัตว์เลี้ยงบางส่วนยังเป็นข้อมูลแรกรับชั่วคราว",
			tone: "warning",
			priority: 10,
		});
	}

	warningItems.sort((left, right) => left.priority - right.priority);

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

	const isOnVaccinesSection =
		activeTab === "safety-vaccines" && activeSafetySection === "vaccines";

	const goToSafetyTab = () => {
		setActiveTab("safety-vaccines", "safety");
	};

	const primaryWarning = warningItems[0] ?? null;
	const highlightedSecondary = warningItems[1] ?? null;
	const collapsedWarnings = warningItems.slice(SAFETY_STRIP_VISIBLE_LIMIT);

	return {
		mode,
		primaryWarning,
		highlightedSecondary,
		collapsedWarnings,
		hasCollapsedWarnings: collapsedWarnings.length > 0,
		expanded,
		setExpanded,
		canOneClickConfirmClear,
		confirmClearSafety,
		isConfirmingSafety,
		goToSafetyTab,
		shortcutButtonLabel: isOnVaccinesSection
			? "ดูโปรไฟล์ความปลอดภัย"
			: "คัดแยก & ดูในแท็บ 2",
		hasIncompleteEmergencyProfile,
		canNavigateOwnerProfile: merged.canNavigateOwnerProfile,
		ownerId: encounter.ownerId,
		safetyReviewedAt: detail.safetyReviewedAt,
		safetyReviewedByName: detail.safetyReviewedByName,
	};
}
