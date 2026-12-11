import { cn } from "cn";
import { useAppointmentsHeaderContext } from "#/client/features/appointments/contexts/appointments-header.context";
import { QueueBoardProvider } from "#/client/features/appointments/contexts/queue/queue-board.context";
import { QueueDetailProvider } from "#/client/features/appointments/contexts/queue/queue-detail.context";
import { AppDashboardContent } from "#/client/shared/components/app-dashboard";
import { AppointmentContent } from "../appointment/content/appointment-content";
import { AppointmentSidebar } from "../appointment/sidebar/appointment-sidebar";
import { QueueKanbanBoard } from "../queue/kanban/queue-kanban-board";
import { QueueDetailSheet } from "../queue/sheets/queue-detail-sheet";

export function DashboardWorkSpace() {
	const { selectedMode, selectedRange } = useAppointmentsHeaderContext();

	return (
		<AppDashboardContent
			className={cn("flex-1 gap-4", {
				"@container/appointment": selectedMode === "appointment",
			})}
		>
			{selectedMode === "queue" ? (
				<QueueBoardProvider>
					<QueueDetailProvider>
						<QueueKanbanBoard />
						<QueueDetailSheet />
					</QueueDetailProvider>
				</QueueBoardProvider>
			) : null}
			{selectedMode === "appointment" ? (
				<>
					{selectedRange !== "week" ? (
						<div className="col-span-full @4xl/appointment:col-span-4 @[80rem]/appointment:col-span-3 @[112rem]/appointment:col-span-2">
							<AppointmentSidebar />
						</div>
					) : null}
					<div
						className={cn("col-span-full", {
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
