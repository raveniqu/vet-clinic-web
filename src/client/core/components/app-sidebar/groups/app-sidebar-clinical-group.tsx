import { FlaskConical, HeartPulse, Stethoscope } from "lucide-react";
import type { AppSidebarMenuItem } from "#/client/core/models/app-sidebar.model";
import {
	SidebarGroup,
	SidebarGroupContent,
	SidebarGroupLabel,
} from "#/client/shared/shadcn/components/ui/sidebar";
import { AppSidebarMenus } from "../app-sidebar-menus";

const CLINICAL_MENUS: AppSidebarMenuItem[] = [
	{
		id: "encounters",
		title: "ห้องตรวจ OPD",
		href: "/encounters",
		icon: Stethoscope,
	},
	{
		id: "diagnostics",
		title: "แล็บและภาพวินิจฉัย",
		href: "/diagnostics",
		icon: FlaskConical,
		badge: { tone: "default" },
	},
	{
		id: "surgeries",
		title: "ผ่าตัดและพักฟื้น",
		href: "/surgeries",
		icon: HeartPulse,
		badge: { tone: "destructive" },
	},
];

export function AppSidebarClinicalGroup() {
	return (
		<SidebarGroup className="py-1.5">
			<SidebarGroupLabel className="h-7">งานรักษาพยาบาล</SidebarGroupLabel>
			<SidebarGroupContent>
				<AppSidebarMenus menus={CLINICAL_MENUS} />
			</SidebarGroupContent>
		</SidebarGroup>
	);
}
