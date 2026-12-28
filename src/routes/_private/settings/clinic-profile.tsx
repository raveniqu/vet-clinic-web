import { createFileRoute } from "@tanstack/react-router";
import { getClinicProfileQuery } from "#/client/caches/core/queries/get-clinic-profile.query";
import { ClinicProfileScreen } from "#/client/features/settings/clinic-profile/screen";
import { ClinicProfileErrorScreen } from "#/client/features/settings/clinic-profile/screens/clinic-profile-error.screen";
import { ClinicProfileLoaderScreen } from "#/client/features/settings/clinic-profile/screens/clinic-profile-loader.screen";

export const Route = createFileRoute("/_private/settings/clinic-profile")({
	loader: ({ context }) => context.queryClient.query(getClinicProfileQuery()),
	component: ClinicProfileScreen,
	pendingComponent: ClinicProfileLoaderScreen,
	errorComponent: ClinicProfileErrorScreen,
});
