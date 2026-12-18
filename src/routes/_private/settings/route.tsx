import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayoutScreen } from "#/client/features/settings/layouts/layout.screen";

export const Route = createFileRoute("/_private/settings")({
	component: SettingsLayoutScreen,
});
