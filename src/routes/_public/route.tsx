import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout } from "#/client/core/screens/public.layout";

export const Route = createFileRoute("/_public")({
	component: PublicLayout,
});
