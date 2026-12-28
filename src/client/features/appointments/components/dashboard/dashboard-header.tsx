import { AppSidebarTrigger } from "#/client/core/components/app-sidebar/app-sidebar-trigger";
import { AppDashboardHeader } from "#/client/shared/components/app-dashboard";
import { useSidebar } from "#/client/shared/shadcn/components/ui/sidebar";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import { DashboardHeaderModeAppointment } from "./dashboard-header-mode-appointment";

export function DashboardHeader() {
	const isMobile = useIsMobile();
	const { open: isSidebarOpen } = useSidebar();

	return (
		<AppDashboardHeader className="h-16 shrink-0 flex-row items-center gap-2 md:gap-4">
			{isMobile ? (
				<AppSidebarTrigger />
			) : isSidebarOpen ? (
				<AppSidebarTrigger />
			) : null}
			<DashboardHeaderModeAppointment />
		</AppDashboardHeader>
	);
}
