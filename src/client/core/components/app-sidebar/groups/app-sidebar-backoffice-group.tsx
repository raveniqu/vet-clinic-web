import { Landmark, Package } from "lucide-react";
import type { AppSidebarMenuItem } from "#/client/core/models/app-sidebar.model";
import {
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
} from "#/client/shared/shadcn/components/ui/sidebar";
import { AppSidebarMenus } from "../app-sidebar-menus";

const BACKOFFICE_MENUS: AppSidebarMenuItem[] = [
	{
		id: "inventory",
		title: "คลังยาและจัดซื้อ",
		href: "/inventory/products",
		icon: Package,
		items: [
			{
				id: "inventory-products",
				title: "สินค้าและล็อต",
				href: "/inventory/products",
			},
			{
				id: "inventory-purchasing",
				title: "จัดซื้อและตรวจรับ",
				href: "/inventory/purchasing",
			},
			{
				id: "inventory-stock-control",
				title: "ปรับยอดและสมุดสต็อก",
				href: "/inventory/stock-control",
			},
			{
				id: "inventory-suppliers",
				title: "ผู้จำหน่าย",
				href: "/inventory/suppliers",
			},
		],
	},
	{
		id: "billing",
		title: "การเงินและปิดยอด",
		href: "/billing/invoices",
		icon: Landmark,
		items: [
			{
				id: "billing-invoices",
				title: "ประวัติบิลและใบเสร็จ",
				href: "/billing/invoices",
			},
			{
				id: "billing-refunds",
				title: "คืนเงินและยกเลิกบิล",
				href: "/billing/refunds",
			},
			{
				id: "billing-daily-closing",
				title: "ปิดยอดประจำวัน",
				href: "/billing/daily-closing",
			},
		],
	},
];

export function AppSidebarBackofficeGroup() {
	return (
		<SidebarGroup className="py-1.5">
			<SidebarGroupLabel className="h-7">คลังและการเงิน</SidebarGroupLabel>
			<SidebarGroupContent>
				<AppSidebarMenus menus={BACKOFFICE_MENUS} />
			</SidebarGroupContent>
		</SidebarGroup>
	);
}
