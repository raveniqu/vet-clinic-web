import { queryOptions } from "@tanstack/react-query";
import { employeeKeys } from "../keys";
import {
	getClinicOwnerEmployee,
	getClinicOwnerEmployeeSync,
} from "../mocks/employees.mock-store";

export function getClinicOwnerQuery() {
	return queryOptions({
		queryKey: employeeKeys.clinicOwner(),
		queryFn: () => getClinicOwnerEmployee(),
		initialData: () => getClinicOwnerEmployeeSync(),
	});
}
