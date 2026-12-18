import { cn } from "cn";
import { ChevronRight } from "lucide-react";
import {
	parseMenuHref,
	useAppSidebarMenus,
} from "#/client/core/hooks/use-app-sidebar-menus";
import type { AppSidebarMenuItem } from "#/client/core/models/app-sidebar.model";
import {
	AppSidebarMenuButtonLink,
	AppSidebarMenuSubButtonLink,
} from "#/client/shared/components/app-link";
import {
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
} from "#/client/shared/shadcn/components/ui/collapsible";
import {
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	SidebarMenuSub,
	SidebarMenuSubItem,
} from "#/client/shared/shadcn/components/ui/sidebar";
import { AppSidebarCollapsedMenu } from "./app-sidebar-collapsed-menu";
import { AppSidebarMenuBadge } from "./app-sidebar-menu-badge";

const ACTIVE_MENU_CLASSES =
	"bg-primary/10 font-medium text-primary data-[status=active]:hover:bg-primary/15 data-[status=active]:hover:text-primary dark:bg-sidebar-primary/8 dark:text-sidebar-primary dark:data-[status=active]:hover:bg-sidebar-primary/12 dark:data-[status=active]:hover:text-sidebar-primary";

export function AppSidebarMenus({ menus }: { menus: AppSidebarMenuItem[] }) {
	const {
		isCollapsedIconMode,
		isGroupOpen,
		hasActiveChild,
		isMenuActive,
		handleOpenChange,
		handleNavigate,
	} = useAppSidebarMenus(menus);

	return (
		<SidebarMenu>
			{menus.map((menu) => {
				const MenuIcon = menu.icon;
				const hasSubItems = (menu.items?.length ?? 0) > 0;

				if (hasSubItems && isCollapsedIconMode) {
					return <AppSidebarCollapsedMenu key={menu.id} menu={menu} />;
				}

				if (hasSubItems) {
					const activeChild = hasActiveChild(menu);

					return (
						<Collapsible
							key={menu.id}
							open={isGroupOpen(menu.id)}
							onOpenChange={(nextOpen) => handleOpenChange(menu.id, nextOpen)}
							className="group/collapsible"
							render={<SidebarMenuItem />}
						>
							<CollapsibleTrigger
								render={
									<SidebarMenuButton
										tooltip={menu.title}
										aria-label={menu.title}
										className={cn(
											"justify-between",
											activeChild &&
												"font-medium text-primary dark:text-sidebar-primary",
										)}
									/>
								}
							>
								<span className="flex min-w-0 items-center gap-2">
									<MenuIcon className="size-4 shrink-0" aria-hidden="true" />
									<span className="truncate">{menu.title}</span>
								</span>
								<ChevronRight
									className="size-4 shrink-0 transition-transform duration-200 group-data-open/collapsible:rotate-90 motion-reduce:transition-none"
									aria-hidden="true"
								/>
							</CollapsibleTrigger>
							<CollapsibleContent>
								<SidebarMenuSub>
									{menu.items?.map((item) => {
										const parsedItem = parseMenuHref(item.href);

										return (
											<SidebarMenuSubItem key={item.id}>
												<AppSidebarMenuSubButtonLink
													to={parsedItem.to}
													search={parsedItem.search}
													onClick={handleNavigate}
													className="h-auto min-h-8 py-1.5 text-[13px] leading-relaxed text-sidebar-foreground/80 data-[status=active]:bg-primary/10 data-[status=active]:font-medium data-[status=active]:text-primary data-[status=active]:hover:bg-primary/15 data-[status=active]:hover:text-primary dark:data-[status=active]:bg-sidebar-primary/8 dark:data-[status=active]:text-sidebar-primary dark:data-[status=active]:hover:bg-sidebar-primary/12 dark:data-[status=active]:hover:text-sidebar-primary"
													activeOptions={{
														exact: Boolean(item.exact),
														includeSearch: parsedItem.hasSearch,
													}}
												>
													<span className="truncate">{item.title}</span>
												</AppSidebarMenuSubButtonLink>
												<AppSidebarMenuBadge badge={item.badge} />
											</SidebarMenuSubItem>
										);
									})}
								</SidebarMenuSub>
							</CollapsibleContent>
						</Collapsible>
					);
				}

				const parsedMenu = parseMenuHref(menu.href);

				return (
					<SidebarMenuItem key={menu.id}>
						<AppSidebarMenuButtonLink
							to={parsedMenu.to}
							search={parsedMenu.search}
							tooltip={menu.title}
							aria-label={menu.title}
							onClick={handleNavigate}
							className={cn(isMenuActive(menu) && ACTIVE_MENU_CLASSES)}
							activeProps={{
								className: ACTIVE_MENU_CLASSES,
							}}
							activeOptions={{
								exact: Boolean(menu.exact),
								includeSearch: parsedMenu.hasSearch,
							}}
						>
							<MenuIcon aria-hidden="true" />
							<span>{menu.title}</span>
						</AppSidebarMenuButtonLink>
						<AppSidebarMenuBadge badge={menu.badge} />
					</SidebarMenuItem>
				);
			})}
		</SidebarMenu>
	);
}
