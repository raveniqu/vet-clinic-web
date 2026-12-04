import { QueueAppointmentsTrigger } from "#/client/features/queue/components/board/queue-appointments-trigger";
import { QueueSummary } from "#/client/features/queue/components/board/queue-summary";
import { QueueToolbar } from "#/client/features/queue/components/board/queue-toolbar";
import { QueueWalkInTrigger } from "#/client/features/queue/components/board/queue-walk-in-trigger";
import { AssignVetDialog } from "#/client/features/queue/components/dialogs/assign-vet-dialog";
import { CancelQueueDialog } from "#/client/features/queue/components/dialogs/cancel-queue-dialog";
import { QueueKanbanBoard } from "#/client/features/queue/components/kanban/queue-kanban-board";
import { QueueMobileTabsBoard } from "#/client/features/queue/components/kanban/queue-mobile-tabs-board";
import { QueueDetailSheet } from "#/client/features/queue/components/sheets/queue-detail-sheet";
import { TodayAppointmentsSheet } from "#/client/features/queue/components/sheets/today-appointments-sheet";
import { WalkInSheet } from "#/client/features/queue/components/sheets/walk-in-sheet";
import { QueueDetailProvider } from "#/client/features/queue/contexts/queue-detail.context";
import { WalkInProvider } from "#/client/features/queue/contexts/walk-in.context";
import { useQueueScreen } from "#/client/features/queue/hooks/use-queue-screen";
import {
	AppDashboardActions,
	AppDashboardContent,
	AppDashboardDescription,
	AppDashboardHeader,
	AppDashboardRoot,
	AppDashboardTitle,
} from "#/client/shared/components/app-dashboard";
import { Badge } from "#/client/shared/shadcn/components/ui/badge";

export function QueueWorkspace() {
	const { isMobile, todayDateIso, todayDateLabel } = useQueueScreen();

	return (
		<>
			<AppDashboardRoot className="max-w-full min-w-0">
				<AppDashboardHeader>
					<div className="col-start-1 flex flex-wrap items-center gap-4">
						<AppDashboardTitle className="line-clamp-none">
							คิวตรวจวันนี้
						</AppDashboardTitle>
						<Badge variant="secondary">
							<time dateTime={todayDateIso}>{todayDateLabel}</time>
						</Badge>
					</div>
					<AppDashboardDescription className="line-clamp-none sm:line-clamp-1">
						รับลูกค้ามาโดยไม่นัด (Walk-in) เช็คอินผู้มาตามนัด เรียกคิว และส่งต่อเข้าห้องตรวจ OPD
					</AppDashboardDescription>
					<AppDashboardActions className="col-span-full col-start-1 row-start-3 mt-2 flex-wrap justify-start sm:col-auto sm:col-start-2 sm:row-start-1 sm:mt-0 sm:justify-end">
						<QueueAppointmentsTrigger />
						<QueueWalkInTrigger />
					</AppDashboardActions>
				</AppDashboardHeader>

				<AppDashboardContent>
					<QueueSummary />
				</AppDashboardContent>

				<AppDashboardContent>
					<QueueToolbar />
				</AppDashboardContent>

				<AppDashboardContent>
					{isMobile ? <QueueMobileTabsBoard /> : <QueueKanbanBoard />}
				</AppDashboardContent>
			</AppDashboardRoot>

			<TodayAppointmentsSheet />
			<WalkInProvider>
				<WalkInSheet />
			</WalkInProvider>
			<QueueDetailProvider>
				<QueueDetailSheet />
			</QueueDetailProvider>
			<AssignVetDialog />
			<CancelQueueDialog />
		</>
	);
}
