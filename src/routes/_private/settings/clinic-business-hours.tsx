import { createFileRoute } from "@tanstack/react-router";
import { getClinicScheduleConfigQuery } from "#/client/caches/core/queries/get-clinic-schedule-config.query";
import { ClinicBusinessHoursScreen } from "#/client/features/settings/clinic-business-hours/screen";

export const Route = createFileRoute(
	"/_private/settings/clinic-business-hours",
)({
	loader: ({ context }) =>
		context.queryClient.query(getClinicScheduleConfigQuery()),
	component: ClinicBusinessHoursScreen,
});
