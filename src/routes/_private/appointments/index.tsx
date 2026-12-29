import { createFileRoute } from "@tanstack/react-router";
import { getClinicBusinessHoursQuery } from "#/client/caches/core/queries/get-clinic-business-hours.query";
import { listServiceCatalogsQuery } from "#/client/caches/core/queries/list-service-catalogs.query";
import { listServiceCategoriesQuery } from "#/client/caches/core/queries/list-service-categories.query";
import { AppointmentsScreen } from "#/client/features/appointments/screen";
import { appointmentsSearchSchema } from "#/shared/schemas/appointments/appointment-inputs.schema";

export const Route = createFileRoute("/_private/appointments/")({
	validateSearch: (search) => appointmentsSearchSchema.parse(search),
	loader: async ({ context }) => {
		await Promise.all([
			context.queryClient
				.query(getClinicBusinessHoursQuery())
				.catch(() => undefined),
			context.queryClient
				.query(listServiceCategoriesQuery())
				.catch(() => undefined),
			context.queryClient
				.query(listServiceCatalogsQuery())
				.catch(() => undefined),
		]);
	},
	head: () => ({
		meta: [{ title: "ตารางนัดหมาย | VetCare" }],
	}),
	component: AppointmentsScreen,
});
