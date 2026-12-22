import { useEncounterDetailContext } from "#/client/features/encounters/contexts/encounter-detail.context";
import { useEncounterTabSafetyContext } from "#/client/features/encounters/contexts/encounter-tab-safety.context";
import {
	formatSafetyShortDate,
	sortVaccineSafetyAlerts,
} from "#/client/shared/helpers/clinical-safety-display.helper";

export function useEncounterMedicalAlertsCard() {
	const { merged } = useEncounterDetailContext();
	const {
		capabilities,
		activeAlerts,
		deactivatedAlerts,
		openMedicalAlertSheet,
		openDeactivateAlertDialog,
	} = useEncounterTabSafetyContext();

	const vaccineSafetyAlerts = sortVaccineSafetyAlerts(
		merged.vaccineBook?.safetyAlerts ?? [],
	);
	const totalActiveAlertsCount =
		activeAlerts.length + vaccineSafetyAlerts.length;

	const deactivatedFooterItems = deactivatedAlerts.map((alert) => ({
		key: alert.alertId,
		title: alert.title,
		badges: ["ปิดใช้งานแล้ว"],
		description: alert.deactivationReason
			? `เหตุผล: ${alert.deactivationReason}`
			: alert.description,
		meta: [
			alert.deactivatedAt
				? `ปิดใช้งานเมื่อ ${formatSafetyShortDate(alert.deactivatedAt)}`
				: null,
			alert.deactivatedByName ? `โดย ${alert.deactivatedByName}` : null,
		]
			.filter(Boolean)
			.join(" · "),
	}));

	return {
		activeAlerts,
		vaccineSafetyAlerts,
		totalActiveAlertsCount,
		deactivatedFooterItems,
		canManageMedicalAlerts: capabilities.canManageMedicalAlerts,
		openMedicalAlertSheet,
		openDeactivateAlertDialog,
	};
}
