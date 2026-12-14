import { cn } from "cn";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import { AppDashboardContent } from "#/client/shared/components/app-dashboard";
import { AppointmentContent } from "../appointment/content/appointment-content";
import { AppointmentSidebar } from "../appointment/sidebar/appointment-sidebar";
import { QueueSummary } from "../queue/content/queue-summary";
import { QueueWorkspace } from "../queue/content/queue-workspace";

export function DashboardWorkSpace() {
	const { selectedMode, selectedRange } = useAppointmentsHeaderContext();

	return (
		<AppDashboardContent
			data-slot={
				selectedMode === "appointment" ? "appointment-workspace" : undefined
			}
			className={cn("min-h-0 flex-1 gap-4", {
				"@container/appointment @4xl/appointment:grid-rows-[minmax(0,1fr)]":
					selectedMode === "appointment",
			})}
		>
			{selectedMode === "queue" ? (
				<>
					<QueueSummary />
					<QueueWorkspace />
				</>
			) : null}
			{selectedMode === "appointment" ? (
				<>
					{selectedRange !== "week" ? (
						<div className="col-span-full min-h-0 @4xl/appointment:col-span-4 @4xl/appointment:overflow-y-auto @[80rem]/appointment:col-span-3 @[112rem]/appointment:col-span-2">
							<AppointmentSidebar />
						</div>
					) : null}
					<div
						className={cn("col-span-full flex min-h-0 flex-col", {
							"@4xl/appointment:col-span-8 @[80rem]/appointment:col-span-9 @[112rem]/appointment:col-span-10":
								selectedRange !== "week",
						})}
					>
						<AppointmentContent />
					</div>
				</>
			) : null}
		</AppDashboardContent>
	);
}
