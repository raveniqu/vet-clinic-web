import {
	CalendarCheck,
	ClipboardList,
	PawPrint,
	UsersRound,
} from "lucide-react";
import type { AppSidebarMenuItem } from "#/client/core/models/app-sidebar.model";
import {
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
} from "#/client/shared/shadcn/components/ui/sidebar";
import { AppSidebarMenus } from "../app-sidebar-menus";

const RECEPTION_MENUS: AppSidebarMenuItem[] = [
	{
		id: "queue",
		title: "คิวตรวจวันนี้",
		href: "/queue",
		icon: ClipboardList,
		badge: { tone: "warning" },
	},
	{
		id: "appointments",
		title: "ตารางนัดหมาย",
		href: "/appointments",
		icon: CalendarCheck,
	},
	{
		id: "owners",
		title: "เจ้าของสัตว์",
		href: "/owners",
		icon: UsersRound,
	},
	{
		id: "pets",
		title: "สัตว์เลี้ยง",
		href: "/pets",
		icon: PawPrint,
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
