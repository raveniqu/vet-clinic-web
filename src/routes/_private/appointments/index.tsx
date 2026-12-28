import { createFileRoute } from "@tanstack/react-router";
import { getClinicBusinessHoursQuery } from "#/client/caches/core/queries/get-clinic-business-hours.query";
import { AppointmentsScreen } from "#/client/features/appointments/screen";
import { appointmentsSearchSchema } from "#/shared/schemas/appointments/appointment-inputs.schema";

export const Route = createFileRoute("/_private/appointments/")({
	validateSearch: (search) => appointmentsSearchSchema.parse(search),
	loader: ({ context }) =>
		context.queryClient
			.query(getClinicBusinessHoursQuery())
			.catch(() => undefined),
	head: () => ({
		meta: [{ title: "ตารางนัดหมาย | VetCare" }],
	}),
	component: AppointmentsScreen,
});
