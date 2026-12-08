import { createFileRoute } from "@tanstack/react-router";
import { appointmentsRouteSearchSchema } from "#/client/features/appointments/models/appointments-route-search.model";
import { AppointmentsScreen } from "#/client/features/appointments/screen";

export const Route = createFileRoute("/_private/appointments/")({
	validateSearch: appointmentsRouteSearchSchema,
	head: () => ({
		meta: [{ title: "นัดหมายและคิวตรวจ | VetCare" }],
	}),
	component: AppointmentsScreen,
});
