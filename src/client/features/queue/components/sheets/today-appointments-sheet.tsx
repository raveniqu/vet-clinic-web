import { CalendarCheck, Search, X } from "lucide-react";
import { TodayAppointmentRowProvider } from "#/client/features/queue/contexts/today-appointment-row.context";
import { useTodayAppointmentsSheet } from "#/client/features/queue/hooks/use-today-appointments-sheet";
import {
	AppInputGroup,
	AppInputGroupInput,
} from "#/client/shared/components/app-input-group";
import { AppSheetContent } from "#/client/shared/components/app-sheet";
import { AppTabsTrigger } from "#/client/shared/components/app-tabs";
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
import { Separator } from "#/client/shared/shadcn/components/ui/separator";
import {
	Sheet,
	SheetDescription,
	SheetHeader,
	SheetTitle,
} from "#/client/shared/shadcn/components/ui/sheet";
import { Tabs, TabsList } from "#/client/shared/shadcn/components/ui/tabs";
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
			<AppSheetContent className="flex flex-col gap-0 p-0">
				<SheetHeader className="p-6 pb-4 text-left">
					<SheetTitle className="flex items-center gap-2 text-base sm:text-lg">
						<CalendarCheck className="size-5 text-primary" aria-hidden="true" />
						<span>นัดหมายวันนี้</span>
					</SheetTitle>
					<SheetDescription className="text-xs leading-relaxed">
						กด "เช็คอินเข้าคิว" เพื่อออกบัตรคิว Q-NNN เข้าคอลัมน์รอเรียกได้ทันทีในคลิกเดียว
					</SheetDescription>
				</SheetHeader>

				<div className="flex flex-col gap-3 px-6 pb-4">
					<AppInputGroup className="w-full">
						<AppInputGroupInput
							ref={searchInputRef}
							type="search"
							value={searchQuery}
							onChange={handleSearchChange}
							placeholder="ค้นหารหัสนัด APT-..., ชื่อสัตว์, เจ้าของ หรือเบอร์โทร..."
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
						<TabsList className="w-full">
							<AppTabsTrigger
								value="PENDING_CHECK_IN"
								className="data-active:shadow-md/10"
							>
								<span>รอเช็คอิน</span>
								<Badge variant="secondary" className="tabular-nums">
									{counts.pendingCheckIn}
								</Badge>
							</AppTabsTrigger>
							<AppTabsTrigger
								value="CHECKED_IN"
								className="data-active:shadow-md/10"
							>
								<span>เช็คอิน/เสร็จ</span>
								<Badge variant="secondary" className="tabular-nums">
									{counts.checkedIn}
								</Badge>
							</AppTabsTrigger>
							<AppTabsTrigger
								value="OTHER"
								className="data-active:shadow-md/10"
							>
								<span>ไม่มา/อื่น ๆ</span>
								<Badge variant="secondary" className="tabular-nums">
									{counts.other}
								</Badge>
							</AppTabsTrigger>
						</TabsList>
					</Tabs>
				</div>

				<Separator />

				<div className="min-h-0 flex-1 overflow-y-auto p-6">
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
								<EmptyDescription className="text-xs leading-relaxed">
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
