import type { ErrorComponentProps } from "@tanstack/react-router";
import { AppDashboardRoot } from "#/client/shared/components/app-dashboard";
import { PetDetailsErrorView } from "../components/details/pet-details-error-view";
import { PetDetailsErrorProvider } from "../contexts/pet-details-error.context";

export function PetDetailsErrorScreen({ error, reset }: ErrorComponentProps) {
	return (
		<PetDetailsErrorProvider error={error} reset={reset}>
			<AppDashboardRoot className="mx-auto max-w-3xl justify-center">
				<PetDetailsErrorView />
			</AppDashboardRoot>
		</PetDetailsErrorProvider>
	);
}
