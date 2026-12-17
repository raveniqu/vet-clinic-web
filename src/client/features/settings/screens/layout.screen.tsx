import { Outlet } from "@tanstack/react-router";
import {
	AppDashboardContent,
	AppDashboardRoot,
} from "#/client/shared/components/app-dashboard";
import { SidebarProvider } from "#/client/shared/shadcn/components/ui/sidebar";
import { SettingsSidebarMenus } from "../components/settings-sidebar-menus";

export function SettingsLayoutScreen() {
	return (
		<AppDashboardRoot className="pt-0!">
			<AppDashboardContent className="mx-auto my-auto max-w-5xl min-w-5xl flex-1 flex-row overflow-hidden p-0">
				<SidebarProvider className="col-span-full min-h-0 overflow-clip rounded-2xl border">
					<SettingsSidebarMenus />
					<div className="w-full p-4">
						<Outlet />
					</div>
				</SidebarProvider>
			</AppDashboardContent>
		</AppDashboardRoot>
	);
}
