import { CalendarCheck, SlidersHorizontal } from "lucide-react";
import { TodayAppointmentRowProvider } from "#/client/features/appointments/contexts/appointment/today-appointment-row.context";
import { useAppointmentTodaySheet } from "#/client/features/appointments/hooks/appointment/use-appointment-today-sheet";
import {
	AppFieldLegend,
	AppFieldSet,
} from "#/client/shared/components/app-field";
import { BUTTON_TRANSLUCENT_IDLE } from "#/client/shared/components/app-link";
import { AppSearchInput } from "#/client/shared/components/app-search-input";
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
import { Sheet } from "#/client/shared/shadcn/components/ui/sheet";
import { Tabs, TabsContent } from "#/client/shared/shadcn/components/ui/tabs";
import { AppointmentTodayCard } from "./appointment-today-card";

const TODAY_SHEET_TABS = ["WAITING", "IN_SERVICE_OR_DONE", "OTHER"] as const;

export function AppointmentTodaySheet() {
	const {
		open,
		onOpenChange,
		searchInputRef,
		searchQuery,
		hasSearchQuery,
		handleSearchChange,
		clearSearch,
		activeTab,
		handleTabChange,
		counts,
		visibleAppointments,
	} = useAppointmentTodaySheet();

	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<AppSheetContent className="flex flex-col gap-0 p-0">
				<Tabs
					value={activeTab}
					onValueChange={handleTabChange}
					className="flex min-h-0 flex-1 flex-col gap-0"
				>
					<AppSheetHeader className="relative gap-2 p-4 md:p-6">
						<div className="flex min-w-0 flex-col gap-1 pr-8">
							<AppSheetTitle icon={CalendarCheck}>นัดหมายวันนี้</AppSheetTitle>
							<AppSheetDescription className="leading-relaxed">
								ตรวจสอบรายการนัดหมายและ Walk-in ประจำวัน กด &quot;ส่งเข้าตรวจ&quot;
								เพื่อเปิดเวชระเบียนได้ทันทีในคลิกเดียว
							</AppSheetDescription>
						</div>

						<AppFieldSet className="mt-2 gap-4">
							<AppFieldLegend className="flex w-full items-center justify-between gap-2 text-sm! sm:text-base!">
								<span className="inline-flex items-center gap-2">
									<SlidersHorizontal aria-hidden="true" />
									<span>ค้นหาและกรองนัดหมาย</span>
								</span>
							</AppFieldLegend>

							<AppSearchInput
								inputRef={searchInputRef}
								value={searchQuery}
								onChange={handleSearchChange}
								onClear={clearSearch}
								hasSearchTerm={hasSearchQuery}
								placeholder="ค้นหารหัสนัด, เลขเวชระเบียน, ชื่อสัตว์, เจ้าของ หรือเบอร์โทร..."
								ariaLabel="ค้นหานัดหมายวันนี้"
								clearAriaLabel="ล้างคำค้นหานัดหมาย"
							/>

							<AppTabsList className="w-full">
								<AppTabsTrigger value="WAITING" className="pr-1 pl-3">
									<span className="text-xs md:text-sm">รอเข้าตรวจ</span>
									<Badge
										variant="secondary"
										className="ml-auto tabular-nums md:ml-0"
									>
										{counts.WAITING}
									</Badge>
								</AppTabsTrigger>
								<AppTabsTrigger
									value="IN_SERVICE_OR_DONE"
									className="pr-1 pl-3"
								>
									<span className="text-xs md:text-sm">เข้าตรวจ / ปิดเคส</span>
									<Badge
										variant="secondary"
										className="ml-auto tabular-nums md:ml-0"
									>
										{counts.IN_SERVICE_OR_DONE}
									</Badge>
								</AppTabsTrigger>
								<AppTabsTrigger value="OTHER" className="pr-1 pl-3">
									<span className="text-xs md:text-sm">ไม่มา / อื่น ๆ</span>
									<Badge
										variant="secondary"
										className="ml-auto tabular-nums md:ml-0"
									>
										{counts.OTHER}
									</Badge>
								</AppTabsTrigger>
							</AppTabsList>
						</AppFieldSet>
					</AppSheetHeader>

					<div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6 md:px-6">
						{TODAY_SHEET_TABS.map((tabValue) => (
							<TabsContent
								key={tabValue}
								value={tabValue}
								className="mt-0 flex flex-col gap-4 p-px"
							>
								{tabValue === activeTab ? (
									visibleAppointments.length === 0 ? (
										<Empty className="gap-3 p-8">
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
														variant="ghost"
														className={BUTTON_TRANSLUCENT_IDLE}
														size="sm"
														onClick={clearSearch}
													>
														ล้างคำค้นหา
													</Button>
												</EmptyContent>
											) : null}
										</Empty>
									) : (
										visibleAppointments.map((appointment) => (
											<TodayAppointmentRowProvider
												key={appointment.appointmentId}
												appointment={appointment}
											>
												<AppointmentTodayCard />
											</TodayAppointmentRowProvider>
										))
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
