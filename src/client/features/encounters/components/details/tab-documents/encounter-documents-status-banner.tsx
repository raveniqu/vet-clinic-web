import { useEncounterDocumentsStatusBanner } from "#/client/features/encounters/hooks/use-encounter-documents-status-banner";
import { AppAlert } from "#/client/shared/components/app-alert";

export function EncounterDocumentsStatusBanner() {
	const banner = useEncounterDocumentsStatusBanner();

	if (!banner) {
		return null;
	}

	return (
		<AppAlert
			alertType={banner.variant}
			title={banner.title}
			description={banner.description}
		/>
	);
}
