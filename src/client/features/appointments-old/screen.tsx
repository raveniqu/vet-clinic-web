import { AppointmentsWorkspace } from "#/client/features/appointments-old/components/workspace/appointments-workspace";
import { AppointmentsOverlaysProvider } from "#/client/features/appointments-old/contexts/appointments-overlays.context";
import { AppointmentsWorkspaceProvider } from "#/client/features/appointments-old/contexts/appointments-workspace.context";
import { CalendarDndProvider } from "#/client/features/appointments-old/contexts/calendar-dnd.context";
import { QueueBoardProvider } from "#/client/features/appointments-old/contexts/queue-board.context";

export function AppointmentsOldScreen() {
	return (
		<AppointmentsWorkspaceProvider>
			<QueueBoardProvider>
				<AppointmentsOverlaysProvider>
					<CalendarDndProvider>
						<AppointmentsWorkspace />
					</CalendarDndProvider>
				</AppointmentsOverlaysProvider>
			</QueueBoardProvider>
		</AppointmentsWorkspaceProvider>
	);
}
