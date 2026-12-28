import { createFileRoute } from "@tanstack/react-router";
import { getClinicBusinessHoursQuery } from "#/client/caches/core/queries/get-clinic-business-hours.query";
import { ClinicBusinessHoursScreen } from "#/client/features/settings/clinic-business-hours/screen";
import { ClinicBusinessHoursErrorScreen } from "#/client/features/settings/clinic-business-hours/screens/clinic-business-hours-error.screen";
import { ClinicBusinessHoursLoaderScreen } from "#/client/features/settings/clinic-business-hours/screens/clinic-business-hours-loader.screen";

export const Route = createFileRoute(
	"/_private/settings/clinic-business-hours",
)({
	loader: ({ context }) =>
		context.queryClient.query(getClinicBusinessHoursQuery()),
	component: ClinicBusinessHoursScreen,
	pendingComponent: ClinicBusinessHoursLoaderScreen,
	errorComponent: ClinicBusinessHoursErrorScreen,
});
