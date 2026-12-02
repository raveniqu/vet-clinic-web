import { FileSpreadsheet, Pill, ReceiptText } from "lucide-react";
import type { AppSidebarMenuItem } from "#/client/core/models/app-sidebar.model";
import {
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
} from "#/client/shared/shadcn/components/ui/sidebar";
import { AppSidebarMenus } from "../app-sidebar-menus";

const CHECKOUT_MENUS: AppSidebarMenuItem[] = [
	{
		id: "dispensing",
		title: "คิวจ่ายยา",
		href: "/dispensing",
		icon: Pill,
		badge: { tone: "default" },
	},
	{
		id: "pos",
		title: "คิดเงิน / POS",
		href: "/pos",
		icon: ReceiptText,
	},
	{
		id: "estimates",
		title: "ใบประเมินราคา",
		href: "/estimates",
		icon: FileSpreadsheet,
	},
];

export function AppSidebarCheckoutGroup() {
	return (
		<SidebarGroup className="py-1.5">
			<SidebarGroupLabel className="h-7">จ่ายยาและชำระเงิน</SidebarGroupLabel>
			<SidebarGroupContent>
				<AppSidebarMenus menus={CHECKOUT_MENUS} />
			</SidebarGroupContent>
		</SidebarGroup>
	);
}
