import { createFileRoute, redirect } from "@tanstack/react-router";
import { getCurrentStaffQuery } from "#/client/caches/auth/queries/get-current-staff.query";
import { PrivateLayout } from "#/client/core/screens/private.layout";

export const Route = createFileRoute("/_private")({
	beforeLoad: async ({ context, location }) => {
		const currentStaff = await context.queryClient.query(
			getCurrentStaffQuery(),
		);
		if (!currentStaff) {
			throw redirect({
				to: "/sign-in",
				search: { redirect: location.href },
			});
		}
		return { currentStaff };
	},
	component: PrivateLayout,
});
