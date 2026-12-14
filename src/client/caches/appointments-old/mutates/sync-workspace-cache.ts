import type { QueryClient } from "@tanstack/react-query";
import type { AppointmentsWorkspaceSnapshotDto } from "#/shared/schemas/appointments-old.schema";
import { appointmentKeys } from "../keys";

export async function applyAppointmentsSnapshot(
	queryClient: QueryClient,
	snapshot: AppointmentsWorkspaceSnapshotDto,
): Promise<void> {
	queryClient.setQueryData<AppointmentsWorkspaceSnapshotDto>(
		appointmentKeys.workspace(),
		snapshot,
	);
	await queryClient.invalidateQueries({
		queryKey: appointmentKeys.workspace(),
	});
}
