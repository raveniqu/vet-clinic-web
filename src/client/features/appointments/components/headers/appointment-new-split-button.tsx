import { cn } from "cn";
import { CalendarPlus, ChevronDown, ClipboardPlus, Siren } from "lucide-react";
import { useAppointmentNewSplitButton } from "#/client/features/appointments/hooks/appointment/use-appointment-new-split-button";
import { AppDropdownMenuContent } from "#/client/shared/components/app-dropdown-menu";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { ButtonGroup } from "#/client/shared/shadcn/components/ui/button-group";
import {
	DropdownMenu,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "#/client/shared/shadcn/components/ui/dropdown-menu";

export function AppointmentNewSplitButton() {
	const {
		isMobile,
		isSidebarOpen,
		handleOpenNewBooking,
		handleOpenWalkIn,
		handleOpenEmergency,
	} = useAppointmentNewSplitButton();

	return (
		<ButtonGroup>
			<Button
				type="button"
				variant="default"
				size={isMobile ? "icon-sm" : "default"}
				onClick={handleOpenNewBooking}
				aria-label="สร้างนัดหมายใหม่"
				className={cn({
					"lg:px-3": isSidebarOpen,
				})}
			>
				<CalendarPlus aria-hidden="true" />
				<span
					className={cn("sr-only md:not-sr-only", {
						"md:sr-only lg:not-sr-only": isSidebarOpen,
					})}
				>
					สร้างนัดหมายใหม่
				</span>
			</Button>
			<DropdownMenu>
				<DropdownMenuTrigger
					render={
						<Button
							type="button"
							variant="default"
							size={isMobile ? "icon-sm" : "icon"}
							aria-label="ตัวเลือกเปิดเคสเพิ่มเติม"
						/>
					}
				>
					<ChevronDown aria-hidden="true" />
				</DropdownMenuTrigger>
				<AppDropdownMenuContent align="end" className="w-60">
					<DropdownMenuGroup>
						<DropdownMenuItem onClick={handleOpenWalkIn}>
							<ClipboardPlus aria-hidden="true" />
							<span>เปิดเคส Walk-in ใหม่</span>
						</DropdownMenuItem>
						<DropdownMenuItem
							variant="destructive"
							onClick={handleOpenEmergency}
						>
							<Siren aria-hidden="true" />
							<span>รับเคสฉุกเฉินด่วน</span>
						</DropdownMenuItem>
					</DropdownMenuGroup>
				</AppDropdownMenuContent>
			</DropdownMenu>
		</ButtonGroup>
	);
}
