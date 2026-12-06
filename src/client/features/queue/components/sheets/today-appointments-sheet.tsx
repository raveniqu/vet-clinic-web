import { CalendarCheck, ExternalLink, Search, X } from "lucide-react";
import { TodayAppointmentRowProvider } from "#/client/features/queue/contexts/today-appointment-row.context";
import { useTodayAppointmentsSheet } from "#/client/features/queue/hooks/use-today-appointments-sheet";
import {
	AppCard,
	AppCardAction,
	AppCardContent,
	AppCardDescription,
	AppCardHeader,
	AppCardTitle,
} from "#/client/shared/components/app-card";
import {
	AppInputGroup,
	AppInputGroupInput,
} from "#/client/shared/components/app-input-group";
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_CLASSNAME,
} from "#/client/shared/components/app-link";
import { AppSheetContent } from "#/client/shared/components/app-sheet";
import {
	AppTabsList,
	AppTabsTrigger,
} from "#/client/shared/components/app-tabs";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/client/shared/shadcn/components/ui/empty";
import {
	InputGroupAddon,
	InputGroupButton,
} from "#/client/shared/shadcn/components/ui/input-group";
import { Sheet, SheetHeader } from "#/client/shared/shadcn/components/ui/sheet";
import { Tabs } from "#/client/shared/shadcn/components/ui/tabs";
import { TodayAppointmentCard } from "./today-appointment-card";

export function TodayAppointmentsSheet() {
	const {
		isOpen,
		setIsOpen,
		activeTab,
		handleTabChange,
		searchInputRef,
		searchQuery,
		hasSearchQuery,
		handleSearchChange,
		clearSearch,
		counts,
		visibleAppointments,
	} = useTodayAppointmentsSheet();

	return (
		<Sheet open={isOpen} onOpenChange={setIsOpen}>
			<AppSheetContent>
				<SheetHeader className="mt-8 gap-2 p-6 pb-4 sm:mt-0">
					<AppCard className="rounded-4xl bg-transparent p-px shadow-none ring-0">
						<AppCardHeader className="px-2 pt-0 pb-4">
							<AppCardTitle>
								<CalendarCheck
									className="size-5 text-primary"
									aria-hidden="true"
								/>
								<span className="text-lg">นัดหมายวันนี้</span>
							</AppCardTitle>
							<AppCardDescription className="text-sm leading-relaxed whitespace-normal">
								กด "เช็คอินเข้าคิว" เพื่อออกบัตรคิวเข้าคอลัมน์รอเรียกได้ทันทีในคลิกเดียว
							</AppCardDescription>
							<AppCardAction>
								<AppButtonLink
									to="/appointments"
									search={{ view: "calendar", calendarMode: "day" }}
									variant="ghost"
									className={BUTTON_TRANSLUCENT_CLASSNAME}
									size="sm"
								>
									<ExternalLink data-icon="inline-start" aria-hidden="true" />
									<span>ตารางนัดเต็ม</span>
								</AppButtonLink>
							</AppCardAction>
						</AppCardHeader>
						<AppCardContent className="gap-4 rounded-4xl shadow-sm inset-shadow-xs">
							<AppInputGroup className="w-full">
								<AppInputGroupInput
									ref={searchInputRef}
									type="search"
									value={searchQuery}
									onChange={handleSearchChange}
									placeholder="ค้นหารหัสนัด..., ชื่อสัตว์, เจ้าของ หรือเบอร์โทร..."
									aria-label="ค้นหานัดหมายวันนี้"
								/>
								<InputGroupAddon>
									<Search
										className="size-4 text-muted-foreground"
										aria-hidden="true"
									/>
								</InputGroupAddon>
								{hasSearchQuery ? (
									<InputGroupAddon align="inline-end">
										<InputGroupButton
											type="button"
											size="icon-xs"
											variant="ghost"
											aria-label="ล้างคำค้นหานัดหมาย"
											onClick={clearSearch}
										>
											<X aria-hidden="true" />
										</InputGroupButton>
									</InputGroupAddon>
								) : null}
							</AppInputGroup>

							<Tabs value={activeTab} onValueChange={handleTabChange}>
								<AppTabsList className="w-full">
									<AppTabsTrigger
										value="PENDING_CHECK_IN"
										className="justify-between pr-1 pl-2 sm:justify-center sm:gap-4"
									>
										<span className="text-xs md:text-sm">รอเช็คอิน</span>
										<Badge variant="secondary" className="tabular-nums">
											{counts.pendingCheckIn}
										</Badge>
									</AppTabsTrigger>
									<AppTabsTrigger
										value="CHECKED_IN"
										className="justify-between pr-1 pl-2 sm:justify-center sm:gap-4"
									>
										<span className="text-xs md:text-sm">เช็คอิน/เสร็จ</span>
										<Badge variant="secondary" className="tabular-nums">
											{counts.checkedIn}
										</Badge>
									</AppTabsTrigger>
									<AppTabsTrigger
										value="OTHER"
										className="justify-between pr-1 pl-2 sm:justify-center sm:gap-4"
									>
										<span className="text-xs md:text-sm">ไม่มา/อื่น ๆ</span>
										<Badge variant="secondary" className="tabular-nums">
											{counts.other}
										</Badge>
									</AppTabsTrigger>
								</AppTabsList>
							</Tabs>
						</AppCardContent>
					</AppCard>
				</SheetHeader>

				<div className="min-h-0 flex-1 overflow-y-auto p-6 pt-0">
					{visibleAppointments.length > 0 ? (
						<div className="flex flex-col gap-6">
							{visibleAppointments.map((appointment) => (
								<TodayAppointmentRowProvider
									key={appointment.appointmentId}
									appointment={appointment}
								>
									<TodayAppointmentCard />
								</TodayAppointmentRowProvider>
							))}
						</div>
					) : (
						<Empty>
							<EmptyHeader>
								<EmptyMedia variant="icon">
									<CalendarCheck aria-hidden="true" />
								</EmptyMedia>
								<EmptyTitle className="text-base">
									{hasSearchQuery
										? "ไม่พบนัดหมายที่ค้นหา"
										: "ไม่มีรายการนัดหมายในหมวดนี้"}
								</EmptyTitle>
								<EmptyDescription className="text-sm leading-relaxed">
									{hasSearchQuery
										? "ลองปรับคำค้นหาหรือล้างช่องค้นหาเพื่อดูรายการทั้งหมด"
										: "รายการนัดหมายในกลุ่มสถานะนี้ของวันนี้ครบถ้วนแล้ว"}
								</EmptyDescription>
							</EmptyHeader>
							{hasSearchQuery ? (
								<EmptyContent>
									<Button
										type="button"
										variant="outline"
										size="sm"
										onClick={clearSearch}
									>
										ล้างคำค้นหา
									</Button>
								</EmptyContent>
							) : null}
						</Empty>
					)}
				</div>
			</AppSheetContent>
		</Sheet>
	);
}
