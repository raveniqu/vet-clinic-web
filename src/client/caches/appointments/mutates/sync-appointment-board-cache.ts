import type { QueryClient } from "@tanstack/react-query";
import { encounterKeys } from "#/client/caches/encounters/keys";
import type { AppointmentBoardResponse } from "#/shared/schemas/appointments/appointment-responses.schema";
import { appointmentKeys } from "../keys";

export async function applyAppointmentBoardSnapshot(
	queryClient: QueryClient,
	board: AppointmentBoardResponse,
	options?: { readonly syncEncounters?: boolean },
): Promise<void> {
	queryClient.setQueryData<AppointmentBoardResponse>(
		appointmentKeys.board(),
		board,
	);
	const invalidations: Promise<void>[] = [
		queryClient.invalidateQueries({
			queryKey: encounterKeys.details(),
		}),
	];
	if (options?.syncEncounters) {
		invalidations.push(
			queryClient.invalidateQueries({ queryKey: encounterKeys.lists() }),
			queryClient.invalidateQueries({
				queryKey: encounterKeys.infiniteLists(),
			}),
			queryClient.invalidateQueries({ queryKey: encounterKeys.summaries() }),
			queryClient.invalidateQueries({ queryKey: encounterKeys.petTargets() }),
		);
	}
	await Promise.all(invalidations);
}
