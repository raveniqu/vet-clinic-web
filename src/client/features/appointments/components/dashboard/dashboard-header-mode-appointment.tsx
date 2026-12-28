import { ReceptionSearchTrigger } from "#/client/features/reception-search/components/reception-search-trigger";
import { AppointmentGoCurrentRangeTrigger } from "../headers/appointment-go-current-range-trigger";
import { AppointmentRangeLabel } from "../headers/appointment-range-label";
import { AppointmentRangePaginationTrigger } from "../headers/appointment-range-pagination-trigger";
import { AppointmentRangeSelector } from "../headers/appointment-range-selector";
import { AppointmentRecallTrigger } from "../headers/appointment-recall-trigger";
import { AppointmentScheduleExceptionTrigger } from "../headers/appointment-schedule-exception-trigger";
import { AppointmentNewSheet } from "../sheets/appointment-new-sheet";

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
				<AppointmentRecallTrigger />
				<AppointmentScheduleExceptionTrigger />
				<AppointmentRangeSelector />
				<AppointmentNewSheet />
			</div>
		</div>
	);
}
