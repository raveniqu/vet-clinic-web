import { Building2 } from "lucide-react";
import { useAppClinicProfile } from "#/client/core/hooks/use-app-clinic-profile";
import {
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "#/client/shared/shadcn/components/ui/sidebar";

export function AppClinicIdentity() {
	const { clinicName, subtitle } = useAppClinicProfile();

	return (
		<SidebarMenu>
			<SidebarMenuItem>
				<SidebarMenuButton
					size="lg"
					tooltip={clinicName}
					className="pointer-events-none cursor-default hover:bg-transparent active:bg-transparent"
				>
					<div className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
						<Building2 className="size-4" aria-hidden="true" />
					</div>
					<div className="grid min-w-0 flex-1 text-left text-sm leading-tight">
						<span className="truncate font-semibold">{clinicName}</span>
						<span className="truncate text-xs text-muted-foreground">
							{subtitle}
						</span>
					</div>
				</SidebarMenuButton>
			</SidebarMenuItem>
		</SidebarMenu>
	);
}
