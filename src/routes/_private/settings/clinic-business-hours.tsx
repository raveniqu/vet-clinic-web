import { createFileRoute } from "@tanstack/react-router";
import { ClinicBusinessHoursScreen } from "#/client/features/settings/screens/clinic-business-hours.screen";

export const Route = createFileRoute(
	"/_private/settings/clinic-business-hours",
)({
	component: ClinicBusinessHoursScreen,
});
