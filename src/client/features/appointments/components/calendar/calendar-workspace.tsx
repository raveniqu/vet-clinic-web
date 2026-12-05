import { useCalendarToolbar } from "#/client/features/appointments/hooks/use-calendar-toolbar";
import {
	AppCard,
	AppCardContent,
	AppCardHeader,
} from "#/client/shared/components/app-card";
import { CalendarDayView } from "./calendar-day-view";
import { CalendarMobileSidebarSheet } from "./calendar-mobile-sidebar-sheet";
import { CalendarMonthSplitView } from "./calendar-month-split-view";
import { CalendarSidebar } from "./calendar-sidebar";
import { CalendarToolbar } from "./calendar-toolbar";
import { CalendarWeekView } from "./calendar-week-view";

export function CalendarWorkspace() {
	const { calendarMode } = useCalendarToolbar();

	return (
		<>
			<CalendarMobileSidebarSheet />

			<div className="flex min-w-0 items-start gap-6">
				<CalendarSidebar />

				<AppCard className="min-w-0 flex-1">
					<AppCardHeader className="p-4 lg:p-6">
						<CalendarToolbar />
					</AppCardHeader>
					<AppCardContent className="p-4 lg:p-6">
						{calendarMode === "day" ? (
							<CalendarDayView />
						) : calendarMode === "week" ? (
							<CalendarWeekView />
						) : (
							<CalendarMonthSplitView />
						)}
					</AppCardContent>
				</AppCard>
			</div>
		</>
	);
}
