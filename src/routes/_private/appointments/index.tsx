import { createFileRoute, redirect } from "@tanstack/react-router";
import { appointmentsSearchSchema } from "#/client/features/appointments/contexts/appointments-header.context";
import { AppointmentsScreen } from "#/client/features/appointments/screen";

export const Route = createFileRoute("/_private/appointments/")({
	validateSearch: (search) => appointmentsSearchSchema.parse(search),
	beforeLoad: ({ search }) => {
		if (!search.mode) {
			throw redirect({
				to: "/appointments",
				search: { ...search, mode: "queue" },
				replace: true,
			});
		}
	},
	head: () => ({
		meta: [{ title: "นัดหมายและคิวตรวจ | VetCare" }],
	}),
	component: AppointmentsScreen,
});
