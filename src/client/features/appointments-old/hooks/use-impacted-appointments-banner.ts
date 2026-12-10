import { useCallback, useMemo } from "react";
import { useAppointmentsOverlaysContext } from "#/client/features/appointments-old/contexts/appointments-overlays.context";
import { useAppointmentsWorkspaceContext } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import { findAllImpactedAppointments } from "#/client/features/appointments-old/models/appointment-impact.helpers";

export function useImpactedAppointmentsBanner() {
	const {
		todayIso,
		appointments,
		vets,
		businessHours,
		closures,
		workSchedules,
		approvedLeaves,
		scheduleExceptions,
		getVetShortName,
	} = useAppointmentsWorkspaceContext();
	const { openImpactedSheet } = useAppointmentsOverlaysContext();

	const impactedItems = useMemo(
		() =>
			findAllImpactedAppointments({
				todayIso,
				appointments,
				vets,
				businessHours,
				closures,
				workSchedules,
				approvedLeaves,
				scheduleExceptions,
			}),
		[
			appointments,
			approvedLeaves,
			businessHours,
			closures,
			scheduleExceptions,
			todayIso,
			vets,
			workSchedules,
		],
	);

	const summaryDescription = useMemo(() => {
		if (impactedItems.length === 0) return "";
		const previewLabels = impactedItems
			.slice(0, 3)
			.map(
				(item) =>
					`${item.appointment.petName} (${getVetShortName(item.appointment.veterinarianId)})`,
			);
		const extraCount = impactedItems.length - previewLabels.length;
		const pdpaPhoneCount = impactedItems.filter(
			(item) => !item.appointment.ownerAppointmentConsent,
		).length;
		const pdpaSuffix =
			pdpaPhoneCount > 0
				? ` · ${pdpaPhoneCount} เคสต้องโทรแจ้งด้วยตนเอง (ไม่ยินยอมรับข้อความ)`
				: "";

		return `${previewLabels.join(", ")}${extraCount > 0 ? ` และอีก ${extraCount} นัด` : ""}${pdpaSuffix}`;
	}, [getVetShortName, impactedItems]);

	const handleOpenImpactedSheet = useCallback(() => {
		openImpactedSheet();
	}, [openImpactedSheet]);

	return {
		isVisible: impactedItems.length > 0,
		impactedCount: impactedItems.length,
		summaryDescription,
		handleOpenImpactedSheet,
	};
}
