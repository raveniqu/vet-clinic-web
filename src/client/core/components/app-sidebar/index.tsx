import { AppSidebarAccordionProvider } from "#/client/core/contexts/app-sidebar-accordion.context";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuItem,
	useSidebar,
} from "#/client/shared/shadcn/components/ui/sidebar";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import { AppBranchSwitcher } from "../app-branch-switcher";
import { AppProfile } from "../app-profile";
import { AppSidebarSettingsLink } from "./app-sidebar-settings-link";
import { AppSidebarTrigger } from "./app-sidebar-trigger";
import { AppSidebarBackofficeGroup } from "./groups/app-sidebar-backoffice-group";
import { AppSidebarCheckoutGroup } from "./groups/app-sidebar-checkout-group";
import { AppSidebarClinicalGroup } from "./groups/app-sidebar-clinical-group";
import { AppSidebarManagementGroup } from "./groups/app-sidebar-management-group";
import { AppSidebarOverviewGroup } from "./groups/app-sidebar-overview-group";
import { AppSidebarReceptionGroup } from "./groups/app-sidebar-reception-group";

export function AppSidebar() {
	const { open: isSidebarOpen } = useSidebar();
	const isMobile = useIsMobile();

	return (
		<Sidebar variant="inset" collapsible="icon">
			<AppSidebarAccordionProvider>
				<SidebarHeader>
					<SidebarMenu>
						<SidebarMenuItem className="flex items-center pt-2">
							{isMobile ? (
								<AppBranchSwitcher />
							) : isSidebarOpen ? (
								<AppBranchSwitcher />
							) : null}
							{isMobile ? null : isSidebarOpen ? null : (
								<AppSidebarTrigger className="ml-auto" />
							)}
						</SidebarMenuItem>
					</SidebarMenu>
				</SidebarHeader>
				<SidebarContent className="gap-1">
					<AppSidebarOverviewGroup />
					<AppSidebarReceptionGroup />
					<AppSidebarClinicalGroup />
					<AppSidebarCheckoutGroup />
					<AppSidebarBackofficeGroup />
					<AppSidebarManagementGroup />
				</SidebarContent>
				<SidebarFooter>
					<AppSidebarSettingsLink />
					<AppProfile />
				</SidebarFooter>
			</AppSidebarAccordionProvider>
		</Sidebar>
	);
}
