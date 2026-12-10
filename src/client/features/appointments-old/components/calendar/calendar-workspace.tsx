import { useCalendarToolbar } from "#/client/features/appointments-old/hooks/use-calendar-toolbar";
import {
	AppCard,
	AppCardContent,
	AppCardFooter,
	AppCardHeader,
} from "#/client/shared/components/app-card";
import { CalendarDayView } from "./calendar-day-view";
import { CalendarDisplayPopover } from "./calendar-display-popover";
import { CalendarMobileView } from "./calendar-mobile-view";
import { CalendarMonthSplitView } from "./calendar-month-split-view";
import { CalendarServiceLegend } from "./calendar-service-legend";
import { CalendarToolbar } from "./calendar-toolbar";
import { CalendarVetFilterStrip } from "./calendar-vet-filter-strip";
import { CalendarWeekView } from "./calendar-week-view";

export function CalendarWorkspace() {
	const { calendarMode } = useCalendarToolbar();

	return (
		<>
			<CalendarMobileView />

			<div className="hidden min-h-0 min-w-0 flex-1 flex-col @3xl/appointments:flex">
				<AppCard className="flex min-h-0 min-w-0 flex-1 flex-col">
					<AppCardHeader className="shrink-0 p-4 lg:px-6 lg:py-4">
						<CalendarToolbar />
					</AppCardHeader>
					<AppCardContent className="flex min-h-0 flex-1 flex-col px-4 pt-0 pb-4 lg:px-6 lg:pb-4">
						{calendarMode === "day" ? (
							<CalendarDayView />
						) : calendarMode === "week" ? (
							<CalendarWeekView />
						) : (
							<CalendarMonthSplitView />
						)}
					</AppCardContent>
					<AppCardFooter className="shrink-0 flex-wrap items-center justify-between gap-4 px-4 lg:px-6">
						<CalendarVetFilterStrip />
						<div className="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-4">
							<CalendarServiceLegend />
							<CalendarDisplayPopover />
						</div>
					</AppCardFooter>
				</AppCard>
			</div>
		</>
	);
}
