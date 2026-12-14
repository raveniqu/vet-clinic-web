import { AppointmentGoCurrentRangeTrigger } from "../appointment/headers/appointment-go-current-range-trigger";
import { AppointmentRangeLabel } from "../appointment/headers/appointment-range-label";
import { AppointmentRangePaginationTrigger } from "../appointment/headers/appointment-range-pagination-trigger";
import { AppointmentRangeSelector } from "../appointment/headers/appointment-range-selector";
import { AppointmentRecallTrigger } from "../appointment/headers/appointment-recall-trigger";
import { AppointmentScheduleExceptionTrigger } from "../appointment/headers/appointment-schedule-exception-trigger";
import { AppointmentNewSheet } from "../appointment/sheets/appointment-new-sheet";
import { DashboardSearchTrigger } from "./dashboard-search-trigger";

export function DashboardHeaderModeAppointment() {
	return (
		<div className="flex w-full items-center justify-between gap-2">
			<div className="flex items-center gap-1 sm:gap-2 md:gap-4">
				<AppointmentGoCurrentRangeTrigger />
				<AppointmentRangePaginationTrigger />
				<AppointmentRangeLabel />
			</div>
			<div className="flex items-center gap-1 sm:gap-2 md:gap-4">
				<DashboardSearchTrigger />
				<AppointmentRecallTrigger />
				<AppointmentScheduleExceptionTrigger />
				<AppointmentRangeSelector />
				<AppointmentNewSheet />
			</div>
		</div>
	);
}
