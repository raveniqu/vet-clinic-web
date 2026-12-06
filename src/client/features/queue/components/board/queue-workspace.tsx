import { QueueAppointmentsTrigger } from "#/client/features/queue/components/board/queue-appointments-trigger";
import { QueueMobileSummary } from "#/client/features/queue/components/board/queue-mobile-summary";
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
import { GhostBadge } from "#/client/shared/components/app-badge";
import {
	AppDashboardActions,
	AppDashboardContent,
	AppDashboardDescription,
	AppDashboardHeader,
	AppDashboardRoot,
	AppDashboardTitle,
} from "#/client/shared/components/app-dashboard";

export function QueueWorkspace() {
	const { isMobile, todayDateIso, todayDateLabel } = useQueueScreen();

	return (
		<>
			<AppDashboardRoot>
				<AppDashboardHeader>
					<AppDashboardTitle className="flex flex-wrap items-center gap-2">
						<span>คิวตรวจวันนี้</span>
						<GhostBadge>
							<time dateTime={todayDateIso}>{todayDateLabel}</time>
						</GhostBadge>
					</AppDashboardTitle>
					<AppDashboardDescription className="col-span-full">
						รับลูกค้ามาโดยไม่นัด เช็คอินผู้มาตามนัด เรียกคิว และส่งต่อเข้าห้องตรวจ OPD
					</AppDashboardDescription>
					<AppDashboardActions>
						<QueueAppointmentsTrigger />
						<QueueWalkInTrigger />
					</AppDashboardActions>
				</AppDashboardHeader>

				<AppDashboardContent>
					{isMobile ? <QueueMobileSummary /> : <QueueSummary />}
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
