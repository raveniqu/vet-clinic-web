import { Outlet, useMatchRoute } from "@tanstack/react-router";
import { AppShellContent } from "#/client/shared/components/app-shell";
import {
	SidebarInset,
	SidebarProvider,
} from "#/client/shared/shadcn/components/ui/sidebar";
import { AppHeader } from "../components/app-header";
import { AppSidebar } from "../components/app-sidebar";

export function PrivateLayout() {
	const matchRoute = useMatchRoute();

	const isAppointmentPage = matchRoute({ to: "/appointments" });

	return (
		<SidebarProvider className="min-w-0 overflow-x-clip">
			<AppSidebar />
			<SidebarInset>
				{!isAppointmentPage ? <AppHeader /> : null}
				<AppShellContent
					className={isAppointmentPage ? "p-0 lg:p-0" : undefined}
				>
					<Outlet />
				</AppShellContent>
			</SidebarInset>
		</SidebarProvider>
	);
}
