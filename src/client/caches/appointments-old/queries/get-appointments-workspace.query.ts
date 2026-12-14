import { queryOptions } from "@tanstack/react-query";
import { appointmentKeys } from "../keys";
import {
	getAppointmentsWorkspaceSnapshot,
	getAppointmentsWorkspaceSnapshotSync,
} from "../mocks/appointments.mock-store";

export function getAppointmentsWorkspaceQuery() {
	return queryOptions({
		queryKey: appointmentKeys.workspace(),
		queryFn: () => getAppointmentsWorkspaceSnapshot(),
		initialData: () => getAppointmentsWorkspaceSnapshotSync(),
	});
}
