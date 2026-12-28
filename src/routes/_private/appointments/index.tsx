import { createFileRoute, redirect } from "@tanstack/react-router";
import { getClinicBusinessHoursQuery } from "#/client/caches/core/queries/get-clinic-business-hours.query";
import { AppointmentsScreen } from "#/client/features/appointments/screen";
import { appointmentsSearchSchema } from "#/shared/schemas/appointments/appointment-inputs.schema";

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
	loader: ({ context }) =>
		context.queryClient
			.query(getClinicBusinessHoursQuery())
			.catch(() => undefined),
	head: () => ({
		meta: [{ title: "นัดหมายและคิวตรวจ | VetCare" }],
	}),
	component: AppointmentsScreen,
});
