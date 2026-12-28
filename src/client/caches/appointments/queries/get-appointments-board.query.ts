import { queryOptions } from "@tanstack/react-query";
import { ensureRealPatientsHydrated } from "#/client/caches/shared/real-patient-hydration";
import { appointmentKeys } from "../keys";
import {
	getAppointmentsBoardSnapshot,
	getAppointmentsBoardSnapshotSync,
} from "../mocks/appointments.mock-store";

export function getAppointmentsBoardQuery() {
	return queryOptions({
		queryKey: appointmentKeys.board(),
		queryFn: async () => {
			await ensureRealPatientsHydrated();
			return getAppointmentsBoardSnapshot();
		},
		initialData: () => getAppointmentsBoardSnapshotSync(),
		initialDataUpdatedAt: 0,
	});
}
