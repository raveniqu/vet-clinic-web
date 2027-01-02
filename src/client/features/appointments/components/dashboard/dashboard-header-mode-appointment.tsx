import { ReceptionSearchTrigger } from "#/client/features/reception-search/components/reception-search-trigger";
import { AppointmentGoCurrentRangeTrigger } from "../headers/appointment-go-current-range-trigger";
import { AppointmentNewSplitButton } from "../headers/appointment-new-split-button";
import { AppointmentRangeLabel } from "../headers/appointment-range-label";
import { AppointmentRangePaginationTrigger } from "../headers/appointment-range-pagination-trigger";
import { AppointmentRangeSelector } from "../headers/appointment-range-selector";
import { AppointmentRecallTrigger } from "../headers/appointment-recall-trigger";
import { AppointmentScheduleExceptionTrigger } from "../headers/appointment-schedule-exception-trigger";
import { AppointmentTodayTrigger } from "../headers/appointment-today-trigger";

export function DashboardHeaderModeAppointment() {
	return (
		<div className="flex w-full items-center justify-between gap-2">
			<div className="flex items-center gap-1 sm:gap-2 md:gap-4">
				<AppointmentGoCurrentRangeTrigger />
				<AppointmentRangePaginationTrigger />
				<AppointmentRangeLabel />
			</div>
			<div className="flex items-center gap-1 sm:gap-2 md:gap-4">
				<ReceptionSearchTrigger />
				<AppointmentTodayTrigger />
				<AppointmentRecallTrigger />
				<AppointmentScheduleExceptionTrigger />
				<AppointmentRangeSelector />
				<AppointmentNewSplitButton />
			</div>
		</div>
	);
}
