import { Link, useLocation } from "@tanstack/react-router";
import { cn } from "cn";
import {
	isMenuHrefActive,
	parseMenuHref,
} from "#/client/core/hooks/use-app-sidebar-menus";
import type { AppSidebarMenuItem } from "#/client/core/models/app-sidebar.model";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "#/client/shared/shadcn/components/ui/dropdown-menu";
import {
	SidebarMenuButton,
	SidebarMenuItem,
} from "#/client/shared/shadcn/components/ui/sidebar";

export function AppSidebarCollapsedMenu({
	menu,
}: {
	menu: AppSidebarMenuItem;
}) {
	const location = useLocation();
	const MenuIcon = menu.icon;
	const hasActiveChild =
		menu.items?.some((item) =>
			isMenuHrefActive(
				location.pathname,
				location.search,
				item.href,
				item.exact,
			),
		) ?? false;

	return (
		<SidebarMenuItem>
			<DropdownMenu>
				<DropdownMenuTrigger
					render={
						<SidebarMenuButton
							tooltip={menu.title}
							aria-label={menu.title}
							className={cn(
								hasActiveChild &&
									"bg-primary/10 font-medium text-primary hover:bg-primary/15 hover:text-primary dark:bg-sidebar-primary/8 dark:text-sidebar-primary dark:hover:bg-sidebar-primary/12 dark:hover:text-sidebar-primary",
							)}
						/>
					}
				>
					<MenuIcon aria-hidden="true" />
					<span>{menu.title}</span>
				</DropdownMenuTrigger>
				<DropdownMenuContent
					side="right"
					align="start"
					sideOffset={8}
					className="min-w-52"
				>
					<DropdownMenuGroup>
						<DropdownMenuLabel>{menu.title}</DropdownMenuLabel>
						<DropdownMenuSeparator />
						{menu.items?.map((item) => {
							const parsedItem = parseMenuHref(item.href);
							const active = isMenuHrefActive(
								location.pathname,
								location.search,
								item.href,
								item.exact,
							);

							return (
								<DropdownMenuItem
									key={item.id}
									className={cn(
										"min-h-9 max-md:min-h-11",
										active &&
											"bg-primary/10 font-medium text-primary focus:bg-primary/15 focus:text-primary dark:bg-sidebar-primary/8 dark:text-sidebar-primary dark:focus:bg-sidebar-primary/12 dark:focus:text-sidebar-primary",
									)}
									render={
										<Link to={parsedItem.to} search={parsedItem.search} />
									}
								>
									<span className="flex-1 truncate">{item.title}</span>
								</DropdownMenuItem>
							);
						})}
					</DropdownMenuGroup>
				</DropdownMenuContent>
			</DropdownMenu>
		</SidebarMenuItem>
	);
}
