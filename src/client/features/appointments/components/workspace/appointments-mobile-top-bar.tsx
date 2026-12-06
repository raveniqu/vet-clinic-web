import { cn } from "cn";
import {
	BellRing,
	ChevronLeft,
	ClockAlert,
	Ellipsis,
	Plus,
	RotateCcw,
	Search,
} from "lucide-react";
import { useAppointmentsMobileTopBar } from "#/client/features/appointments/hooks/use-appointments-mobile-top-bar";
import { AppDropdownMenuContent } from "#/client/shared/components/app-dropdown-menu";
import { BUTTON_TRANSLUCENT_CLASSNAME } from "#/client/shared/components/app-link";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "#/client/shared/shadcn/components/ui/dropdown-menu";

export function AppointmentsMobileTopBar() {
	const {
		activeTab,
		allActiveCount,
		recallBadgeCount,
		openListView,
		openCalendarView,
		handleOpenCreateBooking,
		handleOpenRecall,
		handleOpenExceptions,
		showInactiveAppointments,
		setShowInactiveAppointments,
		handleResetMockData,
	} = useAppointmentsMobileTopBar();

	return (
		<header className="flex items-center justify-between gap-2 @5xl/appointments:hidden">
			{activeTab === "calendar" ? (
				<h1 className="truncate text-2xl font-semibold tracking-tight text-foreground">
					ตารางนัดหมาย
				</h1>
			) : (
				<div className="flex min-w-0 items-center gap-2">
					<Button
						type="button"
						variant="ghost"
						size="sm"
						onClick={openCalendarView}
						className="px-2"
					>
						<ChevronLeft data-icon="inline-start" aria-hidden="true" />
						<span>ปฏิทิน</span>
					</Button>
					<h1 className="truncate text-base font-semibold text-foreground">
						รายการนัดหมาย
					</h1>
					<Badge variant="secondary" className="shrink-0 tabular-nums">
						{allActiveCount}
					</Badge>
				</div>
			)}

			<div className="flex shrink-0 items-center gap-2">
				{activeTab === "calendar" ? (
					<>
						<Button
							type="button"
							variant="ghost"
							size="icon-sm"
							className={cn(
								BUTTON_TRANSLUCENT_CLASSNAME,
								"@2xl/appointments:hidden",
							)}
							aria-label="ค้นหาและดูแบบรายการ"
							onClick={openListView}
						>
							<Search aria-hidden="true" />
						</Button>
						<Button
							type="button"
							variant="ghost"
							size="sm"
							className={cn(
								BUTTON_TRANSLUCENT_CLASSNAME,
								"hidden @2xl/appointments:inline-flex",
							)}
							onClick={openListView}
						>
							<Search data-icon="inline-start" aria-hidden="true" />
							<span>ค้นหา / รายการ</span>
						</Button>
					</>
				) : null}

				<Button
					type="button"
					variant="default"
					size="icon-sm"
					className="@2xl/appointments:hidden"
					aria-label="สร้างนัดหมาย"
					onClick={handleOpenCreateBooking}
				>
					<Plus aria-hidden="true" />
				</Button>
				<Button
					type="button"
					variant="default"
					size="sm"
					className="hidden @2xl/appointments:inline-flex"
					onClick={handleOpenCreateBooking}
				>
					<Plus data-icon="inline-start" aria-hidden="true" />
					<span>สร้างนัดหมาย</span>
				</Button>

				<DropdownMenu>
					<DropdownMenuTrigger
						render={
							<Button
								type="button"
								variant="ghost"
								size="icon-sm"
								className={BUTTON_TRANSLUCENT_CLASSNAME}
								aria-label="เครื่องมือเพิ่มเติม"
							/>
						}
					>
						<Ellipsis aria-hidden="true" />
					</DropdownMenuTrigger>
					<AppDropdownMenuContent align="end" className="w-64">
						<DropdownMenuGroup>
							<DropdownMenuLabel>เครื่องมือคลินิก</DropdownMenuLabel>
							<DropdownMenuItem
								className="justify-between gap-2"
								onClick={handleOpenRecall}
							>
								<span className="flex items-center gap-2">
									<BellRing aria-hidden="true" />
									<span>ติดตามนัดซ้ำ & วัคซีน</span>
								</span>
								{recallBadgeCount > 0 ? (
									<Badge variant="secondary" className="tabular-nums">
										{recallBadgeCount}
									</Badge>
								) : null}
							</DropdownMenuItem>
							<DropdownMenuItem
								className="gap-2"
								onClick={handleOpenExceptions}
							>
								<ClockAlert aria-hidden="true" />
								<span>บล็อกเวลาสัตวแพทย์</span>
							</DropdownMenuItem>
						</DropdownMenuGroup>
						<DropdownMenuSeparator />
						<DropdownMenuGroup>
							<DropdownMenuLabel>การแสดงผล</DropdownMenuLabel>
							<DropdownMenuCheckboxItem
								checked={showInactiveAppointments}
								closeOnClick={false}
								className="gap-2"
								onCheckedChange={setShowInactiveAppointments}
							>
								แสดงรายการยกเลิก/เลื่อน
							</DropdownMenuCheckboxItem>
						</DropdownMenuGroup>
						<DropdownMenuSeparator />
						<DropdownMenuGroup>
							<DropdownMenuItem className="gap-2" onClick={handleResetMockData}>
								<RotateCcw aria-hidden="true" />
								<span>รีเซ็ตข้อมูลทดลอง</span>
							</DropdownMenuItem>
						</DropdownMenuGroup>
					</AppDropdownMenuContent>
				</DropdownMenu>
			</div>
		</header>
	);
}
