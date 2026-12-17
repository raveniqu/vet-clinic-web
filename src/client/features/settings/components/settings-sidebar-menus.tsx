import { BuildingComplex, CalendarCog, LayoutList } from "lucide-react";
import { AppSidebarMenuButtonLink } from "#/client/shared/components/app-link";
import {
	Sidebar,
	SidebarContent,
	SidebarGroup,
	SidebarGroupContent,
	SidebarMenu,
	SidebarMenuItem,
} from "#/client/shared/shadcn/components/ui/sidebar";

const SETTINGS_MENUS = [
	{
		name: "โปรไฟล์คลีนิก",
		icon: BuildingComplex,
		href: "/settings/clinic-profile",
	},
	{
		name: "วัน-เวลาทำการ",
		icon: CalendarCog,
		href: "/settings/clinic-business-hours",
	},
	{
		name: "บริการภายใน",
		icon: LayoutList,
		href: "/settings/clinic-services",
	},
];

export function SettingsSidebarMenus() {
	return (
		<Sidebar collapsible="none" className="hidden lg:flex">
			<SidebarContent>
				<SidebarGroup>
					<SidebarGroupContent>
						<SidebarMenu>
							{SETTINGS_MENUS.map((item) => (
								<SidebarMenuItem key={item.name}>
									<AppSidebarMenuButtonLink to={item.href}>
										<item.icon />
										<span>{item.name}</span>
									</AppSidebarMenuButtonLink>
								</SidebarMenuItem>
							))}
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>
			</SidebarContent>
		</Sidebar>
	);
}
