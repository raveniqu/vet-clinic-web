import { useMemo } from "react";
import { useAppointmentOverlayContext } from "#/client/features/appointments/contexts/appointment/appointment-overlay.context";
import { findAllImpactedAppointments } from "#/client/features/appointments/helpers/appointment/appointment-impact.helper";
import { useAppointmentsBoardData } from "#/client/features/appointments/hooks/appointment/use-appointments";

export function useAppointmentImpactBanner() {
	const { openImpactedSheet } = useAppointmentOverlayContext();
	const { todayIso, appointments, closures, scheduleExceptions } =
		useAppointmentsBoardData();

	const impactedItems = useMemo(
		() =>
			findAllImpactedAppointments({
				todayIso,
				appointments,
				closures,
				scheduleExceptions,
			}),
		[appointments, closures, scheduleExceptions, todayIso],
	);

	const summaryDescription = useMemo(() => {
		if (impactedItems.length === 0) return "";
		const previewNames = impactedItems
			.slice(0, 3)
			.map((item) => item.appointment.petName)
			.join(", ");
		const remaining = impactedItems.length - 3;
		const noConsentCount = impactedItems.filter(
			(item) => !item.appointment.ownerAppointmentConsent,
		).length;

		return [
			previewNames,
			remaining > 0 ? `และอีก ${remaining} นัด` : null,
			noConsentCount > 0
				? `${noConsentCount} เคสต้องโทรแจ้งด้วยตนเอง (ไม่ยินยอมรับข้อความ)`
				: null,
		]
			.filter(Boolean)
			.join(" · ");
	}, [impactedItems]);

	return {
		impactCount: impactedItems.length,
		title: `พบ ${impactedItems.length} นัดหมายที่ได้รับผลกระทบ`,
		description: summaryDescription,
		handleOpenImpactedSheet: openImpactedSheet,
	};
}
