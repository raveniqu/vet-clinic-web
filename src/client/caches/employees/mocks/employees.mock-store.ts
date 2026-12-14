import { getTodayBangkokIsoDate } from "#/shared/helpers/bangkok-date.helper";
import type {
	EmployeeRecordDto,
	EmployeeRosterSnapshotDto,
} from "#/shared/schemas/employees/employee-responses.schema";
import {
	employeeRecordSchema,
	employeeRosterSnapshotSchema,
} from "#/shared/schemas/employees/employee-responses.schema";
import {
	createInitialEmployeeRosterSnapshot,
	SEED_OWNER_EMPLOYEE,
} from "./employees.mock-seed";

function createValidatedInitialSnapshot(): EmployeeRosterSnapshotDto {
	const todayIso = getTodayBangkokIsoDate();
	return employeeRosterSnapshotSchema.parse(
		createInitialEmployeeRosterSnapshot(todayIso),
	);
}

let mockRosterSnapshot: EmployeeRosterSnapshotDto =
	createValidatedInitialSnapshot();

export function getEmployeeRosterSnapshotSync(): EmployeeRosterSnapshotDto {
	return structuredClone(mockRosterSnapshot);
}

export async function getEmployeeRosterSnapshot(): Promise<EmployeeRosterSnapshotDto> {
	return getEmployeeRosterSnapshotSync();
}

export function getClinicOwnerEmployeeSync(): EmployeeRecordDto {
	const owner =
		mockRosterSnapshot.employees.find(
			(employee) => employee.role === "CLINIC_OWNER",
		) ?? SEED_OWNER_EMPLOYEE;
	return employeeRecordSchema.parse(structuredClone(owner));
}

export async function getClinicOwnerEmployee(): Promise<EmployeeRecordDto> {
	return getClinicOwnerEmployeeSync();
}

export async function resetEmployeesMockStore(): Promise<EmployeeRosterSnapshotDto> {
	mockRosterSnapshot = createValidatedInitialSnapshot();
	return getEmployeeRosterSnapshotSync();
}
