import { BarChart3 } from "lucide-react";
import type { AppSidebarMenuItem } from "#/client/core/models/app-sidebar.model";
import {
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
} from "#/client/shared/shadcn/components/ui/sidebar";
import { AppSidebarMenus } from "../app-sidebar-menus";

const MANAGEMENT_MENUS: AppSidebarMenuItem[] = [
	{
		id: "reports",
		title: "รายงานและสถิติ",
		href: "/reports",
		icon: BarChart3,
	},
];

export function AppSidebarManagementGroup() {
	return (
		<SidebarGroup className="py-1.5">
			<SidebarGroupLabel className="h-7">บริหารคลินิก</SidebarGroupLabel>
			<SidebarGroupContent>
				<AppSidebarMenus menus={MANAGEMENT_MENUS} />
			</SidebarGroupContent>
		</SidebarGroup>
	);
}
