import { cn } from "cn";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCalendarToolbar } from "#/client/features/appointments-old/hooks/use-calendar-toolbar";
import { BUTTON_TRANSLUCENT_CLASSNAME } from "#/client/shared/components/app-link";
import { AppToggleGroupItem } from "#/client/shared/components/app-toggle-group";
import { Button } from "#/client/shared/shadcn/components/ui/button";
import { ToggleGroup } from "#/client/shared/shadcn/components/ui/toggle-group";
import { CalendarDatePopover } from "./calendar-date-popover";

export function CalendarToolbar() {
	const {
		calendarMode,
		handleModeChange,
		isViewingToday,
		handlePreviousPeriod,
		handleNextPeriod,
		jumpToToday,
	} = useCalendarToolbar();

	return (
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
					size="sm"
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

				<CalendarDatePopover />
			</div>

			<ToggleGroup
				value={[calendarMode]}
				onValueChange={handleModeChange}
				aria-label="มุมมองปฏิทิน"
				spacing={2}
			>
				<AppToggleGroupItem value="day" className="min-w-20">
					<span>วัน</span>
				</AppToggleGroupItem>
				<AppToggleGroupItem value="week" className="min-w-20">
					<span>สัปดาห์</span>
				</AppToggleGroupItem>
				<AppToggleGroupItem value="month" className="min-w-20">
					<span>เดือน</span>
				</AppToggleGroupItem>
			</ToggleGroup>
		</div>
	);
}
