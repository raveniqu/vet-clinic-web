import { Outlet } from "@tanstack/react-router";
import {
	AppShellContent,
	AppShellRoot,
} from "#/client/shared/components/app-shell";

export function PublicLayout() {
	return (
		<AppShellRoot>
			<AppShellContent>
				<Outlet />
			</AppShellContent>
		</AppShellRoot>
	);
}
