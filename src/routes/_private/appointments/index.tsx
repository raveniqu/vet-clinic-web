import { createFileRoute } from "@tanstack/react-router";
import { AppointmentsScreen } from "#/client/features/appointments-new/screen";

export const Route = createFileRoute("/_private/appointments/")({
	head: () => ({
		meta: [{ title: "นัดหมายและคิวตรวจ | VetCare" }],
	}),
	component: AppointmentsScreen,
});
