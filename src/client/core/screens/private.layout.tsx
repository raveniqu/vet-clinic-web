import { Outlet, useMatchRoute } from "@tanstack/react-router";
import { cn } from "cn";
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
	const isClinicServicesPage = Boolean(
		matchRoute({ to: "/settings/clinic-services" }),
	);

	return (
		<SidebarProvider
			className={cn(
				"min-w-0 overflow-x-clip",
				isClinicServicesPage && "md:h-svh md:overflow-hidden",
			)}
		>
			<AppSidebar />
			<SidebarInset
				className={cn(isClinicServicesPage && "md:min-h-0 md:overflow-hidden")}
			>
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
