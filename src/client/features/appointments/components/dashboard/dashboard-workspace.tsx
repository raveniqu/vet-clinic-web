import { cn } from "cn";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import { useAppointmentBusinessHoursToast } from "#/client/features/appointments/hooks/appointment/use-appointment-business-hours-toast";
import { useAppointmentFollowUpDeepLink } from "#/client/features/appointments/hooks/appointment/use-appointment-follow-up-deep-link";
import { AppDashboardContent } from "#/client/shared/components/app-dashboard";
import { AppointmentContent } from "../content/appointment-content";
import { AppointmentSidebar } from "../sidebar/appointment-sidebar";

export function DashboardWorkSpace() {
	const { selectedRange } = useAppointmentsHeaderContext();
	useAppointmentFollowUpDeepLink();
	useAppointmentBusinessHoursToast();
	const isMonthView = selectedRange === "month";

	return (
		<AppDashboardContent
			data-slot={
				isMonthView ? "appointment-workspace-month" : "appointment-workspace"
			}
			className={cn("@container/appointment min-h-0 flex-1 gap-4", {
				"@4xl/appointment:grid-rows-[minmax(0,1fr)]": !isMonthView,
				"xl:grid-rows-[minmax(0,1fr)]": isMonthView,
			})}
		>
			{selectedRange !== "week" ? (
				<div
					className={cn(
						"col-span-full min-h-0",
						isMonthView
							? "order-1 xl:order-2 xl:col-span-4 xl:overflow-y-auto @[80rem]/appointment:col-span-3 @[112rem]/appointment:col-span-2"
							: "@4xl/appointment:col-span-4 @4xl/appointment:overflow-y-auto @[80rem]/appointment:col-span-3 @[112rem]/appointment:col-span-2",
					)}
				>
					<AppointmentSidebar />
				</div>
			) : null}
			<div
				className={cn("col-span-full flex min-h-0 flex-col", {
					"gap-4": selectedRange === "week",
					"order-2 xl:order-1 xl:col-span-8 @[80rem]/appointment:col-span-9 @[112rem]/appointment:col-span-10":
						isMonthView,
					"@4xl/appointment:col-span-8 @[80rem]/appointment:col-span-9 @[112rem]/appointment:col-span-10":
						selectedRange !== "week" && !isMonthView,
				})}
			>
				<AppointmentContent />
			</div>
		</AppDashboardContent>
	);
}
