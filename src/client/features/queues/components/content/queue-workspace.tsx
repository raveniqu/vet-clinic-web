import { QueueBoardDndProvider } from "#/client/features/queues/contexts/queue-board-dnd.context";
import { QueueDetailProvider } from "#/client/features/queues/contexts/queue-detail.context";
import { AssignVetDialog } from "../dialogs/assign-vet-dialog";
import { CancelQueueDialog } from "../dialogs/cancel-queue-dialog";
import { CloseQueueDialog } from "../dialogs/close-queue-dialog";
import { NoShowDialog } from "../dialogs/no-show-dialog";
import { QueueKanbanBoard } from "../kanban/queue-kanban-board";
import { QueueMobileTabsBoard } from "../kanban/queue-mobile-tabs-board";
import { QueueDetailOwnerHost } from "../sheets/queue-detail-owner-host";
import { QueueOpenNewCaseSheet } from "../sheets/queue-open-new-case-sheet";
import { QueueTodayAppointmentSheet } from "../sheets/queue-today-appointment-sheet";

export function QueueWorkspace() {
	return (
		<>
			<QueueBoardDndProvider>
				<QueueMobileTabsBoard />
				<QueueKanbanBoard />
			</QueueBoardDndProvider>
			<QueueTodayAppointmentSheet />
			<QueueOpenNewCaseSheet />
			<QueueDetailProvider>
				<QueueDetailOwnerHost />
			</QueueDetailProvider>
			<AssignVetDialog />
			<CloseQueueDialog />
			<CancelQueueDialog />
			<NoShowDialog />
		</>
	);
}
