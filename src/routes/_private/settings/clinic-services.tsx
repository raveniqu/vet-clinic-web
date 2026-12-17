import { createFileRoute } from "@tanstack/react-router";
import { ClinicServicesScreen } from "#/client/features/settings/screens/clinic-services.screen";

export const Route = createFileRoute("/_private/settings/clinic-services")({
	component: ClinicServicesScreen,
});
