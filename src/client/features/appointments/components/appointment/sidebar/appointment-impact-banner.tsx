import { useAppointmentImpactBanner } from "#/client/features/appointments/hooks/appointment/use-appointment-impact-banner";
import { AppAlert } from "#/client/shared/components/app-alert";

export function AppointmentImpactBanner() {
	const { impactCount, title, description } = useAppointmentImpactBanner();

	if (impactCount === 0) {
		return null;
	}

	return (
		<AppAlert alertType="warning" title={title} description={description} />
	);
}
