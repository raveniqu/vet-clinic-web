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
		name: "โปรไฟล์คลินิก",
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
									<AppSidebarMenuButtonLink
										to={item.href}
										className="h-auto min-h-8 py-1.5 leading-relaxed text-sidebar-foreground/80 data-[status=active]:bg-primary/10 data-[status=active]:font-medium data-[status=active]:text-primary data-[status=active]:hover:bg-primary/15 data-[status=active]:hover:text-primary dark:data-[status=active]:bg-sidebar-primary/8 dark:data-[status=active]:text-sidebar-primary dark:data-[status=active]:hover:bg-sidebar-primary/12 dark:data-[status=active]:hover:text-sidebar-primary"
									>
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
