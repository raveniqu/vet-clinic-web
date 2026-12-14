import { queryOptions } from "@tanstack/react-query";
import { appointmentKeys } from "../keys";
import {
	getAppointmentsBoardSnapshot,
	getAppointmentsBoardSnapshotSync,
} from "../mocks/appointments.mock-store";

export function getAppointmentsBoardQuery() {
	return queryOptions({
		queryKey: appointmentKeys.board(),
		queryFn: () => getAppointmentsBoardSnapshot(),
		initialData: () => getAppointmentsBoardSnapshotSync(),
	});
}
