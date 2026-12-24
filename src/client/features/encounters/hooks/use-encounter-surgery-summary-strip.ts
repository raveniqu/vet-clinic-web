import { useEncounterTabSurgeryContext } from "#/client/features/encounters/contexts/encounter-tab-surgery.context";
import { ANESTHESIA_PHASE_META } from "#/client/features/encounters/helpers/encounter-tab-surgery.helper";
import { formatEncounterClockLabel } from "#/client/features/encounters/helpers/encounter-time.helper";

export function useEncounterSurgerySummaryStrip() {
	const { estimates, treatmentConsents, surgeryRecords, latestAnesthesiaLog } =
		useEncounterTabSurgeryContext();

	const acceptedEstimateCount = estimates.filter(
		(item) => item.estimateStatus === "ACCEPTED",
	).length;
	const grantedConsentCount = treatmentConsents.filter(
		(item) => item.isGranted,
	).length;
	const activeSurgeryCount = surgeryRecords.filter(
		(item) =>
			item.surgeryStatus === "IN_PROGRESS" ||
			item.surgeryStatus === "IN_RECOVERY",
	).length;
	const completedSurgeryCount = surgeryRecords.filter(
		(item) =>
			item.surgeryStatus === "DISCHARGED_HOME" ||
			item.surgeryStatus === "REFERRED",
	).length;
	const totalMonitoringLogs = surgeryRecords.reduce(
		(sum, item) => sum + item.monitoringLogs.length,
		0,
	);

	const latestMonitoringLabel = latestAnesthesiaLog
		? `ล่าสุด ${formatEncounterClockLabel(latestAnesthesiaLog.recordedAt)} (${ANESTHESIA_PHASE_META[latestAnesthesiaLog.phase].label})${
				latestAnesthesiaLog.spo2Percent !== null
					? ` · ออกซิเจน ${latestAnesthesiaLog.spo2Percent}%`
					: ""
			}`
		: "ยังไม่มีบันทึกสัญญาณชีพระหว่างวางยาสลบ";

	return {
		totalEstimatesCount: estimates.length,
		acceptedEstimateCount,
		grantedConsentCount,
		totalConsentsCount: treatmentConsents.length,
		totalSurgeriesCount: surgeryRecords.filter(
			(item) => item.surgeryStatus !== "CANCELLED",
		).length,
		activeSurgeryCount,
		completedSurgeryCount,
		totalMonitoringLogs,
		latestMonitoringLabel,
	};
}
