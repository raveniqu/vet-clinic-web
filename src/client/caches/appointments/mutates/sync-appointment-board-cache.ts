import type { QueryClient } from "@tanstack/react-query";
import { encounterKeys } from "#/client/caches/encounters/keys";
import { queueKeys } from "#/client/caches/queues/keys";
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
	await Promise.all([
		queryClient.invalidateQueries({
			queryKey: appointmentKeys.board(),
		}),
		queryClient.invalidateQueries({
			queryKey: queueKeys.board(),
		}),
		queryClient.invalidateQueries({
			queryKey: encounterKeys.details(),
		}),
	]);
}
