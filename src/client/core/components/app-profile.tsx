import { useQuery } from "@tanstack/react-query";
import { ChevronsUpDown, LogOut, Ticket } from "lucide-react";
import { getClinicOwnerQuery } from "#/client/caches/employees/queries/get-clinic-owner.query";
import { AppDropdownMenuContent } from "#/client/shared/components/app-dropdown-menu";
import { AppThemeSwitcher } from "#/client/shared/components/app-theme-switcher";
import { AppUserProfile } from "#/client/shared/components/app-user-profile";
import {
	DropdownMenu,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "#/client/shared/shadcn/components/ui/dropdown-menu";
import {
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	useSidebar,
} from "#/client/shared/shadcn/components/ui/sidebar";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";

export function AppProfile() {
	const isMobile = useIsMobile();
	const { open: isSidebarOpen } = useSidebar();
	const { data: owner } = useQuery(getClinicOwnerQuery());

	return (
		<SidebarMenu>
			<SidebarMenuItem>
				<DropdownMenu>
					<DropdownMenuTrigger
						render={
							<SidebarMenuButton
								size="lg"
								className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
							/>
						}
					>
						<AppUserProfile
							imageSrc=""
							prefix={owner.prefix ?? undefined}
							firstName={owner.firstName ?? owner.fullName}
							lastName={owner.lastName ?? ""}
							subText={owner.roleLabel}
						/>
						<ChevronsUpDown className="size-3.5! stroke-muted-foreground" />
					</DropdownMenuTrigger>
					<AppDropdownMenuContent
						align="end"
						side={isMobile ? "top" : isSidebarOpen ? "top" : "right"}
						className={`${isMobile ? "" : isSidebarOpen ? "max-w-64" : "w-fit max-w-64"}`}
					>
						<DropdownMenuItem>
							<AppUserProfile
								imageSrc=""
								prefix={owner.prefix ?? undefined}
								firstName={owner.firstName ?? owner.fullName}
								lastName={owner.lastName ?? ""}
								subText={owner.roleLabel}
							/>
						</DropdownMenuItem>
						<DropdownMenuSeparator />
						<AppThemeSwitcher />
						<DropdownMenuItem>
							<Ticket />
							<span>ช่วยเหลือและสนับสนุน</span>
						</DropdownMenuItem>
						<DropdownMenuSeparator />
						<DropdownMenuItem variant="destructive">
							<LogOut />
							<span>ออกจากระบบ</span>
						</DropdownMenuItem>
					</AppDropdownMenuContent>
				</DropdownMenu>
			</SidebarMenuItem>
		</SidebarMenu>
	);
}
