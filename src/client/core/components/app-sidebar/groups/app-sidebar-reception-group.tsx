import { CalendarCheck, PawPrint, UsersRound } from "lucide-react";
import type { AppSidebarMenuItem } from "#/client/core/models/app-sidebar.model";
import {
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
} from "#/client/shared/shadcn/components/ui/sidebar";
import { AppSidebarMenus } from "../app-sidebar-menus";

const RECEPTION_MENUS: AppSidebarMenuItem[] = [
	{
		id: "appointments",
		title: "นัดหมายและคิวตรวจ",
		href: "/appointments",
		icon: CalendarCheck,
	},
	{
		id: "appointments-old",
		title: "นัดหมาย (old)",
		href: "/appointments-old",
		icon: CalendarCheck,
	},
	{
		id: "pets",
		title: "สัตว์เลี้ยง",
		href: "/pets",
		icon: PawPrint,
	},
	{
		id: "owners",
		title: "เจ้าของสัตว์",
		href: "/owners",
		icon: UsersRound,
	},
];

export function AppSidebarReceptionGroup() {
	return (
		<SidebarGroup className="py-1.5">
			<SidebarGroupLabel className="h-7">งานต้อนรับ</SidebarGroupLabel>
			<SidebarGroupContent>
				<AppSidebarMenus menus={RECEPTION_MENUS} />
			</SidebarGroupContent>
		</SidebarGroup>
	);
}
