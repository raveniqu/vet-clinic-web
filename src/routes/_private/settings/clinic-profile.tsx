import { createFileRoute } from "@tanstack/react-router";
import { ClinicProfileScreen } from "#/client/features/settings/screens/clinic-profile.screen";

export const Route = createFileRoute("/_private/settings/clinic-profile")({
	component: ClinicProfileScreen,
});
