import { cn } from "cn";
import { ChevronLeft, ChevronRight, SlidersHorizontal } from "lucide-react";
import { useCalendarToolbar } from "#/client/features/appointments/hooks/use-calendar-toolbar";
import { BUTTON_TRANSLUCENT_CLASSNAME } from "#/client/shared/components/app-link";
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";

export function CalendarToolbar() {
	const {
		calendarMode,
		handleModeChange,
		periodHeading,
		selectedDate,
		setSelectedDate,
		isViewingToday,
		handlePreviousPeriod,
		handleNextPeriod,
		jumpToToday,
		openMobileSidebar,
		weekStripDays,
	} = useCalendarToolbar();

	return (
		<div className="flex flex-col gap-4">
			<div className="flex flex-wrap items-center justify-between gap-4">
				<div className="flex flex-wrap items-center gap-2">
					<Button
						type="button"
						variant="ghost"
						className={BUTTON_TRANSLUCENT_CLASSNAME}
						size="icon-sm"
						aria-label={
							calendarMode === "day"
								? "วันก่อนหน้า"
								: calendarMode === "week"
									? "สัปดาห์ก่อนหน้า"
									: "เดือนก่อนหน้า"
						}
						onClick={handlePreviousPeriod}
					>
						<ChevronLeft aria-hidden="true" />
					</Button>
					<Button
						type="button"
						variant={isViewingToday ? "secondary" : "outline"}
						className={cn("min-w-16", BUTTON_TRANSLUCENT_CLASSNAME, {
							"bg-primary/10 inset-shadow-primary": isViewingToday,
						})}
						onClick={jumpToToday}
					>
						วันนี้
					</Button>
					<Button
						type="button"
						variant="ghost"
						className={BUTTON_TRANSLUCENT_CLASSNAME}
						size="icon-sm"
						aria-label={
							calendarMode === "day"
								? "วันถัดไป"
								: calendarMode === "week"
									? "สัปดาห์ถัดไป"
									: "เดือนถัดไป"
						}
						onClick={handleNextPeriod}
					>
						<ChevronRight aria-hidden="true" />
					</Button>

					<h2 className="ml-2 text-base font-semibold text-foreground sm:text-lg">
						<time dateTime={selectedDate}>{periodHeading}</time>
					</h2>
				</div>

				<div className="flex flex-wrap items-center gap-2">
					<Button
						type="button"
						variant="outline"
						size="sm"
						className="@6xl/appointments:hidden"
						onClick={openMobileSidebar}
					>
						<SlidersHorizontal data-icon="inline-start" aria-hidden="true" />
						<span>ปฏิทิน / สัตวแพทย์</span>
					</Button>

					<ToggleGroup
						value={[calendarMode]}
						onValueChange={handleModeChange}
						aria-label="มุมมองปฏิทิน"
						spacing={2}
					>
						<AppToggleGroupItem value="day" className="min-w-24">
							<span>วัน</span>
						</AppToggleGroupItem>
						<AppToggleGroupItem value="week" className="min-w-24">
							<span>สัปดาห์</span>
						</AppToggleGroupItem>
						<AppToggleGroupItem value="month" className="min-w-24">
							<span>เดือน</span>
						</AppToggleGroupItem>
					</ToggleGroup>
				</div>
			</div>

			{/* 7-day quick strip when sidebar is collapsed into drawer */}
			<div className="grid grid-cols-7 gap-2 @6xl/appointments:hidden">
				{weekStripDays.map((day) => (
					<Button
						key={day.isoDate}
						type="button"
						variant={day.isSelected ? "default" : "ghost"}
						size="sm"
						onClick={() => setSelectedDate(day.isoDate)}
						className={cn(
							"flex h-auto min-h-11 flex-col gap-0 py-2",
							!day.isSelected && day.isToday
								? "bg-primary/10 text-primary"
								: "",
						)}
					>
						<span className="text-xs font-normal">{day.weekdayShort}</span>
						<span className="text-sm font-semibold tabular-nums">
							{day.dayNumber}
						</span>
						<span
							className={cn(
								"mt-1 size-1.5 rounded-full",
								day.hasActiveAppointments
									? day.isSelected
										? "bg-primary-foreground"
										: "bg-primary"
									: "bg-transparent",
							)}
							aria-hidden="true"
						/>
					</Button>
				))}
			</div>
		</div>
	);
}
