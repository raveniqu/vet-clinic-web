import { queryOptions } from "@tanstack/react-query";
import { employeeKeys } from "../keys";
import {
	getEmployeeRosterSnapshot,
	getEmployeeRosterSnapshotSync,
} from "../mocks/employees.mock-store";

export function getEmployeeRosterQuery() {
	return queryOptions({
		queryKey: employeeKeys.roster(),
		queryFn: () => getEmployeeRosterSnapshot(),
		initialData: () => getEmployeeRosterSnapshotSync(),
	});
}
