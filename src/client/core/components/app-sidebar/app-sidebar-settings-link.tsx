import { Settings } from "lucide-react";
import type { AppSidebarMenuItem } from "#/client/core/models/app-sidebar.model";
import { AppSidebarMenus } from "./app-sidebar-menus";

const SETTINGS_MENUS: AppSidebarMenuItem[] = [
	{
		id: "settings",
		title: "ตั้งค่าคลินิก",
		href: "/settings/clinic-profile",
		icon: Settings,
		activePathPrefix: "/settings",
	},
];

export function AppSidebarSettingsLink() {
	return <AppSidebarMenus menus={SETTINGS_MENUS} />;
}
