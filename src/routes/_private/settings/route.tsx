import { createFileRoute } from "@tanstack/react-router";
import { SettingsLayoutScreen } from "#/client/features/settings/screens/layout.screen";

export const Route = createFileRoute("/_private/settings")({
	component: SettingsLayoutScreen,
});
