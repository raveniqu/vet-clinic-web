import type { QueryClient } from "@tanstack/react-query";
import type { AppointmentWorkspaceSnapshotDto } from "#/shared/schemas/appointments/appointment-responses.schema";
import { appointmentKeys } from "../keys";

export async function applyAppointmentsSnapshot(
	queryClient: QueryClient,
	snapshot: AppointmentWorkspaceSnapshotDto,
): Promise<void> {
	queryClient.setQueryData<AppointmentWorkspaceSnapshotDto>(
		appointmentKeys.workspace(),
		snapshot,
	);
	await queryClient.invalidateQueries({
		queryKey: appointmentKeys.workspace(),
	});
}
