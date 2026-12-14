import { queryOptions } from "@tanstack/react-query";
import { petsKeys } from "../keys";
import {
	getPetAllergyRecordsSnapshot,
	getPetAllergyRecordsSnapshotSync,
} from "../mocks/pet-allergy-records.mock-store";

export function getPetAllergyRecordsQuery(petId: number) {
	return queryOptions({
		queryKey: petsKeys.allergyRecords(petId),
		queryFn: () => getPetAllergyRecordsSnapshot(petId),
		initialData: () => getPetAllergyRecordsSnapshotSync(petId),
	});
}
