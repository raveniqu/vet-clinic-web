import { BarChart3, UserCog } from "lucide-react";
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
	{
		id: "staff",
		title: "บุคลากรและเวรงาน",
		href: "/staff/employees",
		icon: UserCog,
		items: [
			{
				id: "staff-employees",
				title: "พนักงานและใบอนุญาต",
				href: "/staff/employees",
			},
			{
				id: "staff-schedules",
				title: "ตารางเวรปฏิบัติงาน",
				href: "/staff/schedules",
			},
			{
				id: "staff-leaves",
				title: "การลาหยุด",
				href: "/staff/leaves",
			},
		],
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
