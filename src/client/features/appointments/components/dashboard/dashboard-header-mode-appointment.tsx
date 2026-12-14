import { ChevronLeft, ChevronRight } from "lucide-react";
import { AppointmentNewSheetProvider } from "#/client/features/appointments/contexts/appointment/appointment-new-sheet.context";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import {
	AppButtonLink,
	BUTTON_TRANSLUCENT_IDLE,
} from "#/client/shared/components/app-link";
import { AppointmentRangeSelector } from "../appointment/headers/appointment-range-selector";
import { AppointmentSearchTrigger } from "../appointment/headers/appointment-search-trigger";
import { AppointmentNewSheet } from "../appointment/sheets/appointment-new-sheet";

export function DashboardHeaderModeAppointment() {
	const { selectedRange, todayDate, prevDate, nextDate, dateLabel } =
		useAppointmentsHeaderContext();

	return (
		<div className="flex w-full items-center justify-between gap-2">
			<div className="flex items-center gap-4">
				<AppButtonLink
					to="/appointments"
					search={(prev) => ({
						...prev,
						date: todayDate,
					})}
					className={`${BUTTON_TRANSLUCENT_IDLE} min-w-20`}
					variant="ghost"
					inactiveProps={{
						className:
							"bg-primary/10 shadow-primary inset-shadow-primary shadow-md/20 inset-shadow-sm/10",
					}}
				>
					{selectedRange === "day" ? "วันนี้" : null}
					{selectedRange === "week" ? "สัปดาห์นี้" : null}
					{selectedRange === "month" ? "เดือนนี้" : null}
				</AppButtonLink>
				<div className="flex items-center gap-2">
					<AppButtonLink
						to="/appointments"
						search={(prev) => ({ ...prev, date: prevDate })}
						variant="ghost"
						size="icon"
					>
						<ChevronLeft className="size-5" />
					</AppButtonLink>
					<AppButtonLink
						to="/appointments"
						search={(prev) => ({ ...prev, date: nextDate })}
						variant="ghost"
						size="icon"
					>
						<ChevronRight className="size-5" />
					</AppButtonLink>
				</div>
				<p className="text-xl">{dateLabel}</p>
			</div>
			<div className="flex items-center gap-4">
				<AppointmentSearchTrigger />
				<AppointmentRangeSelector />
				<AppointmentNewSheetProvider>
					<AppointmentNewSheet />
				</AppointmentNewSheetProvider>
			</div>
		</div>
	);
}
