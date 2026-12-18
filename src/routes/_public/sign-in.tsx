import { createFileRoute, redirect } from "@tanstack/react-router";
import { getCurrentStaffQuery } from "#/client/caches/auth/queries/get-current-staff.query";
import {
	authRouteSearchSchema,
	resolvePostSignInPath,
} from "#/client/features/auth/models/auth-route-search.model";
import { SignInScreen } from "#/client/features/auth/screens/sign-in";

export const Route = createFileRoute("/_public/sign-in")({
	validateSearch: authRouteSearchSchema,
	beforeLoad: async ({ context, search }) => {
		const currentStaff = await context.queryClient.query(
			getCurrentStaffQuery(),
		);
		if (currentStaff) {
			const targetPath = resolvePostSignInPath(search.redirect);
			if (targetPath === "/") {
				throw redirect({ to: "/" });
			}
			throw redirect({ href: targetPath });
		}
	},
	head: () => ({
		meta: [
			{
				title: "เข้าสู่ระบบ — Vet Care ERP",
			},
		],
	}),
	component: SignInScreen,
});
