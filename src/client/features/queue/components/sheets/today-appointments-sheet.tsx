import {
	CalendarCheck,
	ExternalLink,
	Search,
	SlidersHorizontal,
	X,
} from "lucide-react";
import { TodayAppointmentRowProvider } from "#/client/features/queue/contexts/today-appointment-row.context";
import { useTodayAppointmentsSheet } from "#/client/features/queue/hooks/use-today-appointments-sheet";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import {
	AppInputGroup,
	AppInputGroupInput,
} from "#/client/shared/components/app-input-group";
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_CLASSNAME,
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
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";
import { Tabs, TabsContent } from "#/client/shared/shadcn/components/ui/tabs";
import { useIsMobile } from "#/client/shared/shadcn/hooks/use-mobile";
import { TodayAppointmentCard } from "./today-appointment-card";

const APPOINTMENT_DRAWER_TABS = [
	"PENDING_CHECK_IN",
	"CHECKED_IN",
	"OTHER",
] as const;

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

	const isMobile = useIsMobile();

	return (
		<Sheet open={isOpen} onOpenChange={setIsOpen}>
			<AppSheetContent showCloseButton={false}>
				<Tabs
					value={activeTab}
					onValueChange={handleTabChange}
					className="flex min-h-0 flex-1 flex-col gap-0"
				>
					<AppSheetHeader className="px-4">
						<AppSheetTitle icon={CalendarCheck}>นัดหมายวันนี้</AppSheetTitle>
						<AppSheetDescription>
							กด "เช็คอินเข้าคิว" เพื่อออกบัตรคิวเข้าคอลัมน์รอเรียกได้ทันทีในคลิกเดียว
						</AppSheetDescription>
						<AppButtonLink
							to="/appointments"
							search={{ view: "calendar", calendarMode: "day" }}
							variant="ghost"
							className={`${BUTTON_TRANSLUCENT_CLASSNAME} absolute top-6 right-4 w-fit sm:right-6`}
							size={isMobile ? "xs" : "sm"}
						>
							<ExternalLink data-icon="inline-start" aria-hidden="true" />
							<span>ตารางนัดเต็ม</span>
						</AppButtonLink>

						<AppFieldSet className="mt-2 gap-4">
							<AppFieldLegend className="flex w-full items-center justify-between gap-2 text-sm! sm:text-base!">
								<span className="inline-flex items-center gap-2">
									<SlidersHorizontal aria-hidden="true" />
									<span>ค้นหาและกรองนัดหมาย</span>
								</span>
							</AppFieldLegend>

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

							<AppTabsList className="w-full">
								<AppTabsTrigger value="PENDING_CHECK_IN" className="pr-1 pl-3">
									<span className="text-xs md:text-sm">รอเช็คอิน</span>
									<Badge
										variant="secondary"
										className="ml-auto tabular-nums md:ml-0"
									>
										{counts.pendingCheckIn}
									</Badge>
								</AppTabsTrigger>
								<AppTabsTrigger value="CHECKED_IN" className="pr-1 pl-3">
									<span className="text-xs md:text-sm">เช็คอิน/เสร็จ</span>
									<Badge
										variant="secondary"
										className="ml-auto tabular-nums md:ml-0"
									>
										{counts.checkedIn}
									</Badge>
								</AppTabsTrigger>
								<AppTabsTrigger value="OTHER" className="pr-1 pl-3">
									<span className="text-xs md:text-sm">ไม่มา/อื่น ๆ</span>
									<Badge
										variant="secondary"
										className="ml-auto tabular-nums md:ml-0"
									>
										{counts.other}
									</Badge>
								</AppTabsTrigger>
							</AppTabsList>
						</AppFieldSet>
					</AppSheetHeader>

					<div className="min-h-0 flex-1 overflow-y-auto px-4 pt-4 pb-6 sm:px-6">
						{APPOINTMENT_DRAWER_TABS.map((tabValue) => (
							<TabsContent
								key={tabValue}
								value={tabValue}
								className="mt-0 flex flex-col gap-6"
							>
								{tabValue === activeTab ? (
									visibleAppointments.length > 0 ? (
										visibleAppointments.map((appointment) => (
											<TodayAppointmentRowProvider
												key={appointment.appointmentId}
												appointment={appointment}
											>
												<TodayAppointmentCard />
											</TodayAppointmentRowProvider>
										))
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
									)
								) : null}
							</TabsContent>
						))}
					</div>
				</Tabs>
			</AppSheetContent>
		</Sheet>
	);
}
