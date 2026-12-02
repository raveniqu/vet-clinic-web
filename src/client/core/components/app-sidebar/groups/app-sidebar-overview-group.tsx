import { LayoutDashboard, ShieldCheck } from "lucide-react";
import type { AppSidebarMenuItem } from "#/client/core/models/app-sidebar.model";
import {
	SidebarGroup,
	SidebarGroupContent,
} from "#/client/shared/shadcn/components/ui/sidebar";
import { AppSidebarMenus } from "../app-sidebar-menus";

const OVERVIEW_MENUS: AppSidebarMenuItem[] = [
	{
		id: "overview",
		title: "ภาพรวมวันนี้",
		href: "/",
		icon: LayoutDashboard,
		exact: true,
	},
	{
		id: "approvals",
		title: "รายการรออนุมัติ",
		href: "/approvals",
		icon: ShieldCheck,
		badge: { tone: "warning" },
	},
];

export function AppSidebarOverviewGroup() {
	return (
		<SidebarGroup className="py-1.5">
			<SidebarGroupContent>
				<AppSidebarMenus menus={OVERVIEW_MENUS} />
			</SidebarGroupContent>
		</SidebarGroup>
	);
}
