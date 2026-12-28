import { Outlet } from "@tanstack/react-router";
import { AppDashboardContent } from "#/client/shared/components/app-dashboard";
import { SidebarProvider } from "#/client/shared/shadcn/components/ui/sidebar";
import { SettingsSidebarMenus } from "./settings-sidebar-menus";

export function SettingsLayoutScreen() {
	return (
		<AppDashboardContent className="mx-auto my-auto w-full max-w-5xl flex-1 flex-row overflow-hidden p-4 pt-0 md:min-h-0 md:grid-rows-[minmax(0,1fr)]">
			<SidebarProvider className="col-span-full min-h-0 overflow-clip rounded-2xl border">
				<SettingsSidebarMenus />
				<div className="flex min-h-0 min-w-0 flex-1 flex-col p-4">
					<Outlet />
				</div>
			</SidebarProvider>
		</AppDashboardContent>
	);
}
