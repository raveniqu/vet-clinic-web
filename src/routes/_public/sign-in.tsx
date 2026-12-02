import { createFileRoute } from "@tanstack/react-router";
import { authRouteSearchSchema } from "#/client/features/auth/models/auth-route-search.model";
import { SignInScreen } from "#/client/features/auth/screens/sign-in";

export const Route = createFileRoute("/_public/sign-in")({
	validateSearch: authRouteSearchSchema,
	head: () => ({
		meta: [
			{
				title: "เข้าสู่ระบบ — Vet Care ERP",
			},
		],
	}),
	component: SignInScreen,
});
