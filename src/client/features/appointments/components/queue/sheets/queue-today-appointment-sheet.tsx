import { CalendarCheck, ExternalLink, Search, SearchX } from "lucide-react";
import { TodayAppointmentRowProvider } from "#/client/features/appointments/contexts/queue/today-appointment-row.context";
import { useQueueTodayAppointmentsSheet } from "#/client/features/appointments/hooks/queue/use-queue-today-appointments-sheet";
import {
	AppInputGroup,
	AppInputGroupInput,
} from "#/client/shared/components/app-input-group";
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_HOVER,
} from "#/client/shared/components/app-link";
import {
	AppSheetContent,
	AppSheetDescription,
	AppSheetHeader,
	AppSheetTitle,
} from "#/client/shared/components/app-sheet";
import {
	AppTabsList,
	AppTabsTrigger,
} from "#/client/shared/components/app-tabs";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import {
	Empty,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";
import { InputGroupAddon } from "#/client/shared/shadcn/components/ui/input-group";
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";
import { Tabs } from "#/client/shared/shadcn/components/ui/tabs";
import { QueueTodayAppointmentCard } from "./queue-today-appointment-card";

export function QueueTodayAppointmentSheet() {
	const {
		open,
		onOpenChange,
		closeTodaySheet,
		searchQuery,
		setSearchQuery,
		activeTab,
		handleTabChange,
		counts,
		visibleAppointments,
	} = useQueueTodayAppointmentsSheet();

	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<AppSheetContent
				showCloseButton={false}
				className="flex flex-col gap-0 bg-background p-0"
			>
				<AppSheetHeader className="relative gap-2 p-4 md:p-6">
					<div className="flex items-start justify-between gap-4">
						<div className="flex min-w-0 flex-1 flex-col gap-1">
							<AppSheetTitle icon={CalendarCheck}>นัดหมายวันนี้</AppSheetTitle>
							<AppSheetDescription>
								กด &quot;เช็คอินเข้าคิว&quot;
								เพื่อออกบัตรคิวเข้าคอลัมน์รอเรียกได้ทันทีในคลิกเดียว
							</AppSheetDescription>
						</div>
						<AppButtonLink
							to="/appointments"
							search={(prev) => ({
								...prev,
								mode: "appointment",
								range: "day",
							})}
							variant="ghost"
							className={BUTTON_TRANSLUCENT_HOVER}
							size="sm"
							onClick={closeTodaySheet}
						>
							<ExternalLink className="size-4" aria-hidden="true" />
							<span>ตารางนัดเต็ม</span>
						</AppButtonLink>
					</div>

					<div className="flex flex-col gap-3 pt-2">
						<AppInputGroup>
							<InputGroupAddon>
								<Search
									className="size-4 text-muted-foreground"
									aria-hidden="true"
								/>
							</InputGroupAddon>
							<AppInputGroupInput
								value={searchQuery}
								onChange={(event) => setSearchQuery(event.target.value)}
								placeholder="ค้นหารหัสนัดหมาย, ชื่อสัตว์, เจ้าของ หรือเบอร์โทร..."
								aria-label="ค้นหานัดหมายวันนี้"
							/>
						</AppInputGroup>

						<Tabs
							value={activeTab}
							onValueChange={(value) => {
								if (typeof value === "string") {
									handleTabChange(value);
								}
							}}
						>
							<AppTabsList className="flex w-full scrollbar-none overflow-x-auto">
								<AppTabsTrigger
									value="PENDING_CHECK_IN"
									className="flex-1 gap-2 px-3 text-xs sm:text-sm"
								>
									<span>รอเช็คอิน</span>
									<Badge variant="secondary" className="tabular-nums">
										{counts.PENDING_CHECK_IN}
									</Badge>
								</AppTabsTrigger>
								<AppTabsTrigger
									value="CHECKED_IN"
									className="flex-1 gap-2 px-3 text-xs sm:text-sm"
								>
									<span>เช็คอินแล้ว</span>
									<Badge variant="secondary" className="tabular-nums">
										{counts.CHECKED_IN}
									</Badge>
								</AppTabsTrigger>
								<AppTabsTrigger
									value="OTHER"
									className="flex-1 gap-2 px-3 text-xs sm:text-sm"
								>
									<span>อื่นๆ</span>
									<Badge variant="secondary" className="tabular-nums">
										{counts.OTHER}
									</Badge>
								</AppTabsTrigger>
							</AppTabsList>
						</Tabs>
					</div>
				</AppSheetHeader>

				<div className="flex-1 overflow-y-auto px-4 pb-6 md:px-6">
					{visibleAppointments.length === 0 ? (
						<Empty className="gap-3 p-8">
							<EmptyHeader>
								<EmptyMedia variant="icon">
									<SearchX aria-hidden="true" />
								</EmptyMedia>
								<EmptyTitle className="text-sm font-medium">
									ไม่พบรายการนัดหมายในหมวดนี้
								</EmptyTitle>
								<EmptyDescription className="text-xs leading-relaxed">
									{counts.total === 0 && searchQuery.trim().length > 0
										? "ลองปรับคำค้นหาเพื่อตรวจสอบนัดหมายรายการอื่น"
										: "เลือกแท็บอื่นหรือเปิดตารางนัดหมายเต็มเพื่อดูรายการทั้งหมด"}
								</EmptyDescription>
							</EmptyHeader>
						</Empty>
					) : (
						<div className="flex flex-col gap-3 p-px">
							{visibleAppointments.map((appointment) => (
								<TodayAppointmentRowProvider
									key={appointment.appointmentId}
									appointment={appointment}
								>
									<QueueTodayAppointmentCard />
								</TodayAppointmentRowProvider>
							))}
						</div>
					)}
				</div>
			</AppSheetContent>
		</Sheet>
	);
}
