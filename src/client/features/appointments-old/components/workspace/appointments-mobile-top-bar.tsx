import {
	BellRing,
	CalendarDays,
	ChevronLeft,
	ClockAlert,
	Ellipsis,
	Plus,
	RotateCcw,
} from "lucide-react";
import { QueueAppointmentsTrigger } from "#/client/features/appointments-old/components/queue/queue-appointments-trigger";
import { QueueWalkInTrigger } from "#/client/features/appointments-old/components/queue/queue-walk-in-trigger";
import { AppointmentsQuickSearch } from "#/client/features/appointments-old/components/workspace/appointments-quick-search";
import { useAppointmentsMobileTopBar } from "#/client/features/appointments-old/hooks/use-appointments-mobile-top-bar";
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
		activeQueueCount,
		selectedDateActiveCount,
		recallBadgeCount,
		openTodayQueueView,
		openCalendarView,
		handleOpenCreateBooking,
		handleOpenRecall,
		handleOpenExceptions,
		showInactiveAppointments,
		setShowInactiveAppointments,
		handleResetMockData,
	} = useAppointmentsMobileTopBar();

	return (
		<header className="flex shrink-0 items-center justify-between gap-2 @5xl/appointments:hidden">
			{activeTab === "today" ? (
				<div className="flex min-w-0 items-center gap-2">
					<h1 className="truncate text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
						คิวตรวจวันนี้
					</h1>
					<Badge variant="secondary" className="shrink-0 tabular-nums">
						{activeQueueCount}
					</Badge>
				</div>
			) : (
				<div className="flex min-w-0 items-center gap-2">
					<Button
						type="button"
						variant="ghost"
						size="sm"
						onClick={openTodayQueueView}
						className="px-2"
					>
						<ChevronLeft data-icon="inline-start" aria-hidden="true" />
						<span>คิววันนี้</span>
					</Button>
					<h1 className="truncate text-base font-semibold text-foreground sm:text-lg">
						ปฏิทินนัดหมาย
					</h1>
					<Badge variant="secondary" className="shrink-0 tabular-nums">
						{selectedDateActiveCount}
					</Badge>
				</div>
			)}

			<div className="flex shrink-0 items-center gap-2">
				<AppointmentsQuickSearch />
				{activeTab === "today" ? (
					<>
						<Button
							type="button"
							variant="ghost"
							size="icon-sm"
							className={BUTTON_TRANSLUCENT_CLASSNAME}
							aria-label="เปิดปฏิทินนัดหมาย"
							onClick={openCalendarView}
						>
							<CalendarDays aria-hidden="true" />
						</Button>
						<QueueAppointmentsTrigger />
						<QueueWalkInTrigger />
					</>
				) : (
					<>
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
					</>
				)}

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
						{activeTab === "today" ? (
							<DropdownMenuGroup>
								<DropdownMenuLabel>สลับมุมมอง & นัดหมาย</DropdownMenuLabel>
								<DropdownMenuItem className="gap-2" onClick={openCalendarView}>
									<CalendarDays aria-hidden="true" />
									<span>ดูปฏิทินนัดหมาย</span>
								</DropdownMenuItem>
								<DropdownMenuItem
									className="gap-2"
									onClick={handleOpenCreateBooking}
								>
									<Plus aria-hidden="true" />
									<span>สร้างนัดหมายใหม่</span>
								</DropdownMenuItem>
							</DropdownMenuGroup>
						) : (
							<>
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
							</>
						)}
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
