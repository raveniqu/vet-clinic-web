import { useEncounterSurgeryStatusBanner } from "#/client/features/encounters/hooks/use-encounter-surgery-status-banner";
import { AppAlert } from "#/client/shared/components/app-alert";

export function EncounterSurgeryStatusBanner() {
	const { variant, title, description } = useEncounterSurgeryStatusBanner();

	if (!variant) {
		return null;
	}

	if (variant === "deceased" || variant === "cancelled") {
		return (
			<AppAlert alertType="negative" title={title} description={description} />
		);
	}

	if (variant === "active-surgery" || variant === "consent-warning") {
		return (
			<AppAlert alertType="warning" title={title} description={description} />
		);
	}

	if (variant === "closed") {
		return (
			<AppAlert alertType="info" title={title} description={description} />
		);
	}

	return (
		<AppAlert alertType="success" title={title} description={description} />
	);
}
