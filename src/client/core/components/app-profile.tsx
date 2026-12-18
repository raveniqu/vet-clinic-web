import { ChevronsUpDown, LogOut, Ticket } from "lucide-react";
import { AppConfirmDialog } from "#/client/shared/components/app-confirm-dialog";
import { AppDropdownMenuContent } from "#/client/shared/components/app-dropdown-menu";
import { AppThemeSwitcher } from "#/client/shared/components/app-theme-switcher";
import { AppUserProfile } from "#/client/shared/components/app-user-profile";
import {
	DropdownMenu,
	DropdownMenuGroup,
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
import { Skeleton } from "#/client/shared/shadcn/components/ui/skeleton";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import { useAppProfile } from "../hooks/use-app-profile";

export function AppProfile() {
	const isMobile = useIsMobile();
	const { open: isSidebarOpen } = useSidebar();
	const {
		currentStaff,
		isStaffPending,
		isSignOutDialogOpen,
		setSignOutDialogOpen,
		openSignOutDialog,
		confirmSignOut,
		isSigningOut,
	} = useAppProfile();

	if (!currentStaff) {
		if (!isStaffPending) {
			return null;
		}
		return (
			<SidebarMenu>
				<SidebarMenuItem>
					<div className="flex items-center gap-2 p-2">
						<Skeleton className="size-8 shrink-0 rounded-full" />
						<div className="flex flex-1 flex-col gap-1">
							<Skeleton className="h-4 w-24" />
							<Skeleton className="h-3 w-16" />
						</div>
					</div>
				</SidebarMenuItem>
			</SidebarMenu>
		);
	}

	return (
		<>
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
								fullName={currentStaff.fullName}
								subText={currentStaff.roleLabel}
							/>
							<ChevronsUpDown
								className="size-3.5! stroke-muted-foreground"
								aria-hidden="true"
							/>
						</DropdownMenuTrigger>
						<AppDropdownMenuContent
							align="end"
							side={isMobile ? "top" : isSidebarOpen ? "top" : "right"}
							className={`${isMobile ? "" : isSidebarOpen ? "max-w-64" : "w-fit max-w-64"}`}
						>
							<DropdownMenuGroup>
								<DropdownMenuItem>
									<AppUserProfile
										fullName={currentStaff.fullName}
										subText={currentStaff.roleLabel}
									/>
								</DropdownMenuItem>
							</DropdownMenuGroup>
							<DropdownMenuSeparator />
							<DropdownMenuGroup>
								<AppThemeSwitcher />
								<DropdownMenuItem>
									<Ticket aria-hidden="true" />
									<span>ช่วยเหลือและสนับสนุน</span>
								</DropdownMenuItem>
							</DropdownMenuGroup>
							<DropdownMenuSeparator />
							<DropdownMenuGroup>
								<DropdownMenuItem
									variant="destructive"
									disabled={isSigningOut}
									onClick={openSignOutDialog}
								>
									<LogOut aria-hidden="true" />
									<span>ออกจากระบบ</span>
								</DropdownMenuItem>
							</DropdownMenuGroup>
						</AppDropdownMenuContent>
					</DropdownMenu>
				</SidebarMenuItem>
			</SidebarMenu>

			<AppConfirmDialog
				open={isSignOutDialogOpen}
				onOpenChange={setSignOutDialogOpen}
				title="ยืนยันออกจากระบบ"
				description="คุณต้องการออกจากระบบใช่หรือไม่? ระบบจะล้างข้อมูลเซสชันปัจจุบันบนอุปกรณ์นี้"
				confirmLabel="ออกจากระบบ"
				cancelLabel="ยกเลิก"
				isPending={isSigningOut}
				variant="destructive"
				onConfirm={confirmSignOut}
			/>
		</>
	);
}
