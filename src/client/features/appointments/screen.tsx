import { AppointmentsWorkspace } from "#/client/features/appointments/components/workspace/appointments-workspace";
import { AppointmentsOverlaysProvider } from "#/client/features/appointments/contexts/appointments-overlays.context";
import { AppointmentsWorkspaceProvider } from "#/client/features/appointments/contexts/appointments-workspace.context";
import { CalendarDndProvider } from "#/client/features/appointments/contexts/calendar-dnd.context";
import { QueueBoardProvider } from "#/client/features/appointments/contexts/queue-board.context";

export function AppointmentsScreen() {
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
