import type { ErrorComponentProps } from "@tanstack/react-router";
import { EncounterDetailsErrorView } from "../components/details/chrome/encounter-details-error-view";
import { EncounterDetailsErrorProvider } from "../contexts/encounter-details-error.context";

export function EncounterDetailsErrorScreen({
	error,
	reset,
}: ErrorComponentProps) {
	return (
		<EncounterDetailsErrorProvider error={error} reset={reset}>
			<EncounterDetailsErrorView />
		</EncounterDetailsErrorProvider>
	);
}
