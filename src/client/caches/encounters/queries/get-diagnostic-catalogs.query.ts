import { queryOptions } from "@tanstack/react-query";
import { encounterKeys } from "../keys";
import {
	getDiagnosticCatalogsInStore,
	getDiagnosticCatalogsSnapshotSync,
} from "../mocks/encounters.mock-store";

export function getDiagnosticCatalogsQuery() {
	return queryOptions({
		queryKey: encounterKeys.diagnosticCatalogs(),
		queryFn: () => getDiagnosticCatalogsInStore(),
		initialData: () => getDiagnosticCatalogsSnapshotSync(),
	});
}
