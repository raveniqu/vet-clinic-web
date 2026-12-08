import { queryOptions } from "@tanstack/react-query";
import {
	getAppointmentsWorkspaceSnapshot,
	getAppointmentsWorkspaceSnapshotSync,
} from "../appointments.mock-store";
import { appointmentKeys } from "../keys";

export function getAppointmentsWorkspaceQuery() {
	return queryOptions({
		queryKey: appointmentKeys.workspace(),
		queryFn: () => getAppointmentsWorkspaceSnapshot(),
		initialData: () => getAppointmentsWorkspaceSnapshotSync(),
	});
}
