import { createFileRoute } from "@tanstack/react-router";
import { appointmentsRouteSearchSchema } from "#/client/features/appointments-old/models/appointments-route-search.model";
import { AppointmentsOldScreen } from "#/client/features/appointments-old/screen";

export const Route = createFileRoute("/_private/appointments-old/")({
	validateSearch: appointmentsRouteSearchSchema,
	head: () => ({
		meta: [{ title: "นัดหมายและคิวตรวจ | VetCare" }],
	}),
	component: AppointmentsOldScreen,
});
