import type { QueryClient } from "@tanstack/react-query";
import type { AppointmentBoardResponse } from "#/shared/schemas/appointments/appointment-responses.schema";
import { appointmentKeys } from "../keys";

export async function applyAppointmentBoardSnapshot(
	queryClient: QueryClient,
	board: AppointmentBoardResponse,
): Promise<void> {
	queryClient.setQueryData<AppointmentBoardResponse>(
		appointmentKeys.board(),
		board,
	);
	await queryClient.invalidateQueries({
		queryKey: appointmentKeys.board(),
	});
}
